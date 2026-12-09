import mongoose, { type ClientSession } from 'mongoose';
import type { PlantCategory } from '@/lib/validation';
import SolarLead, { type ISolarLead } from '@/server/models/SolarLead';
import User, { type IUser } from '@/server/models/User';
import UtmCampaign, { type IUtmCampaign } from '@/server/models/UtmCampaign';

export class IdentityConflictError extends Error {
  constructor(
    message = 'Email address and phone number are already associated with different profiles.',
  ) {
    super(message);
    this.name = 'IdentityConflictError';
  }
}

export interface CreateUserInput {
  name: string;
  email: string;
  phone: string;
  countryCode: string;
  timezone: string;
  city?: string;
  pincode?: string;
  latestPlantCategory?: PlantCategory;
  latestMonthlyBill?: number;
}

export interface CreateLeadInput {
  idempotencyKey?: string;
  monthlyBill?: number;
  plantCategory?: PlantCategory;
  requirementDetails?: string;
}

export interface CreateCampaignInput {
  route: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

export interface LeadQueryFilter {
  start: Date;
  end: Date;
  category?: PlantCategory;
  page: number;
  limit: number;
}

export interface PopulatedLeadRecord {
  _id: string;
  name?: string;
  email?: string;
  phone?: string;
  countryCode?: string;
  timezone?: string;
  city?: string;
  pincode?: string;
  submissionCount?: number;
  lastSubmittedAt?: Date;
  status?: string;
  monthlyBill?: number;
  plantCategory?: PlantCategory;
  requirementDetails?: string;
  route?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  userCreatedAt?: Date;
  utmCreatedAt?: Date;
}

function isUnsupportedTransactionError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const err = error as { code?: number; message?: string };
  return (
    err.code === 20 ||
    (typeof err.message === 'string' &&
      err.message.includes('Transaction numbers are only allowed on a replica set'))
  );
}

function isDuplicateKeyError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  return (error as { code?: number }).code === 11000;
}

async function runWithOptionalTransaction<T>(
  work: (session?: ClientSession) => Promise<T>,
): Promise<T> {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    try {
      const result = await work(session);
      await session.commitTransaction();
      return result;
    } catch (error) {
      if (session.inTransaction()) {
        await session.abortTransaction();
      }
      if (isUnsupportedTransactionError(error)) {
        return work(undefined);
      }
      throw error;
    }
  } finally {
    await session.endSession();
  }
}

function buildUserUpdateSet(userData: CreateUserInput): Record<string, unknown> {
  const updateSet: Record<string, unknown> = {
    name: userData.name,
    countryCode: userData.countryCode,
    timezone: userData.timezone,
    lastSubmittedAt: new Date(),
  };

  if (userData.city !== undefined) {
    updateSet.city = userData.city;
  }
  if (userData.pincode !== undefined) {
    updateSet.pincode = userData.pincode;
  }
  if (userData.latestPlantCategory !== undefined) {
    updateSet.latestPlantCategory = userData.latestPlantCategory;
  }
  if (userData.latestMonthlyBill !== undefined) {
    updateSet.latestMonthlyBill = userData.latestMonthlyBill;
  }

  return updateSet;
}

export class LeadRepository {
  async findUsersByEmailOrPhone(
    email: string,
    phone: string,
    session?: ClientSession,
  ): Promise<IUser[]> {
    const query = User.find({ $or: [{ email }, { phone }] });
    if (session) {
      query.session(session);
    }
    return query.exec();
  }

  private async findExistingByIdempotencyKey(
    idempotencyKey: string,
    session?: ClientSession,
  ): Promise<{
    user: IUser;
    lead: ISolarLead;
    campaign: IUtmCampaign;
    userStatus: 'existing';
    deduplicated: true;
  } | null> {
    const leadQuery = SolarLead.findOne({ idempotencyKey });
    if (session) leadQuery.session(session);
    const existingLead = await leadQuery.exec();
    if (!existingLead) {
      return null;
    }

    const userQuery = User.findById(existingLead.userId);
    if (session) userQuery.session(session);
    const existingUser = await userQuery.exec();

    const campaignQuery = UtmCampaign.findOne({ leadId: existingLead._id });
    if (session) campaignQuery.session(session);
    const existingCampaign = await campaignQuery.exec();

    if (!existingUser || !existingCampaign) {
      return null;
    }

    return {
      user: existingUser,
      lead: existingLead,
      campaign: existingCampaign,
      userStatus: 'existing',
      deduplicated: true,
    };
  }

  private async insertLeadAndCampaign(
    userId: mongoose.Types.ObjectId,
    leadData: CreateLeadInput,
    campaignData: CreateCampaignInput,
    session?: ClientSession,
  ): Promise<{ lead: ISolarLead; campaign: IUtmCampaign }> {
    const sessionOpts = session ? { session } : {};
    const [lead] = await SolarLead.create([{ ...leadData, userId }], sessionOpts);

    try {
      const [campaign] = await UtmCampaign.create(
        [{ ...campaignData, userId, leadId: lead._id }],
        sessionOpts,
      );

      return { lead, campaign };
    } catch (error) {
      if (!session) {
        await SolarLead.deleteOne({ _id: lead._id }).catch(() => undefined);
      }
      throw error;
    }
  }

  private async appendSubmissionToExistingUser(
    existing: IUser,
    userData: CreateUserInput,
    leadData: CreateLeadInput,
    campaignData: CreateCampaignInput,
    session?: ClientSession,
  ): Promise<{
    user: IUser;
    lead: ISolarLead;
    campaign: IUtmCampaign;
    userStatus: 'existing';
    deduplicated: false;
  }> {
    const sessionOpts = session ? { session } : {};
    const updatedUser = await User.findByIdAndUpdate(
      existing._id,
      {
        $set: buildUserUpdateSet(userData),
        $inc: { submissionCount: 1 },
      },
      { returnDocument: 'after', ...sessionOpts },
    );

    const resolvedUser = updatedUser ?? existing;
    try {
      const { lead, campaign } = await this.insertLeadAndCampaign(
        resolvedUser._id as mongoose.Types.ObjectId,
        leadData,
        campaignData,
        session,
      );

      return {
        user: resolvedUser,
        lead,
        campaign,
        userStatus: 'existing',
        deduplicated: false,
      };
    } catch (error) {
      if (!session) {
        await User.updateOne(
          { _id: resolvedUser._id },
          { $inc: { submissionCount: -1 } },
        ).catch(() => undefined);
      }
      throw error;
    }
  }

  async upsertLeadSubmission(
    userData: CreateUserInput,
    leadData: CreateLeadInput,
    campaignData: CreateCampaignInput,
  ): Promise<{
    user: IUser;
    lead: ISolarLead;
    campaign: IUtmCampaign;
    userStatus: 'new' | 'existing';
    deduplicated: boolean;
  }> {
    try {
      return await runWithOptionalTransaction(async (session) => {
        if (leadData.idempotencyKey) {
          const existingRetry = await this.findExistingByIdempotencyKey(
            leadData.idempotencyKey,
            session,
          );
          if (existingRetry) {
            return existingRetry;
          }
        }

        const matches = await this.findUsersByEmailOrPhone(
          userData.email,
          userData.phone,
          session,
        );

        if (matches.length > 1) {
          throw new IdentityConflictError();
        }

        if (matches.length === 1) {
          return this.appendSubmissionToExistingUser(
            matches[0],
            userData,
            leadData,
            campaignData,
            session,
          );
        }

        const sessionOpts = session ? { session } : {};
        const [createdUser] = await User.create(
          [{ ...userData, submissionCount: 1, lastSubmittedAt: new Date() }],
          sessionOpts,
        );

        try {
          const { lead, campaign } = await this.insertLeadAndCampaign(
            createdUser._id as mongoose.Types.ObjectId,
            leadData,
            campaignData,
            session,
          );

          return {
            user: createdUser,
            lead,
            campaign,
            userStatus: 'new' as const,
            deduplicated: false,
          };
        } catch (error) {
          if (!session) {
            await User.deleteOne({ _id: createdUser._id }).catch(() => undefined);
          }
          throw error;
        }
      });
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        if (leadData.idempotencyKey) {
          const existingRetry = await this.findExistingByIdempotencyKey(
            leadData.idempotencyKey,
          );
          if (existingRetry) {
            return existingRetry;
          }
        }

        const matches = await this.findUsersByEmailOrPhone(userData.email, userData.phone);
        if (matches.length > 1) {
          throw new IdentityConflictError();
        }
        if (matches.length === 1) {
          return this.appendSubmissionToExistingUser(
            matches[0],
            userData,
            leadData,
            campaignData,
          );
        }
      }
      throw error;
    }
  }

  async findLeadsPaginated(filter: LeadQueryFilter): Promise<{
    data: PopulatedLeadRecord[];
    total: number;
  }> {
    const matchStage: Record<string, unknown> = {
      createdAt: {
        $gte: filter.start,
        $lte: filter.end,
      },
    };

    const skip = (filter.page - 1) * filter.limit;

    const itemEnrichmentStages: mongoose.PipelineStage.FacetPipelineStage[] = [
      ...(filter.category
        ? []
        : [
            {
              $lookup: {
                from: 'solar_leads',
                localField: 'leadId',
                foreignField: '_id',
                as: 'leadDoc',
              },
            } satisfies mongoose.PipelineStage.FacetPipelineStage,
            {
              $unwind: { path: '$leadDoc', preserveNullAndEmptyArrays: true },
            } satisfies mongoose.PipelineStage.FacetPipelineStage,
          ]),
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'userDoc',
        },
      },
      { $unwind: { path: '$userDoc', preserveNullAndEmptyArrays: true } },
      {
        $addFields: {
          userCreatedAt: '$userDoc.createdAt',
          utmCreatedAt: '$createdAt',
        },
      },
      {
        $replaceRoot: {
          newRoot: {
            $mergeObjects: ['$userDoc', '$leadDoc', '$$ROOT'],
          },
        },
      },
      {
        $project: {
          __v: 0,
          updatedAt: 0,
          createdAt: 0,
          userId: 0,
          leadId: 0,
          userDoc: 0,
          leadDoc: 0,
          latestPlantCategory: 0,
          latestMonthlyBill: 0,
        },
      },
    ];

    const pipeline: mongoose.PipelineStage[] = [
      { $match: matchStage },
      { $sort: { createdAt: -1 } },
    ];

    if (filter.category) {
      pipeline.push(
        {
          $lookup: {
            from: 'solar_leads',
            localField: 'leadId',
            foreignField: '_id',
            as: 'leadDoc',
          },
        },
        { $unwind: { path: '$leadDoc', preserveNullAndEmptyArrays: true } },
        {
          $match: {
            'leadDoc.plantCategory': filter.category,
          },
        },
      );
    }

    pipeline.push({
      $facet: {
        metadata: [{ $count: 'total' }],
        items: [
          { $skip: skip },
          { $limit: filter.limit },
          ...itemEnrichmentStages,
        ],
      },
    });

    const [facetResult] = await UtmCampaign.aggregate<{
      metadata: Array<{ total: number }>;
      items: PopulatedLeadRecord[];
    }>(pipeline);

    const total = facetResult?.metadata[0]?.total ?? 0;
    const data = facetResult?.items ?? [];

    return { data, total };
  }
}
