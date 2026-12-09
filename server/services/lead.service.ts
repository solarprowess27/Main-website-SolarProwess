import {
  type LeadRepository,
  type CreateCampaignInput,
  type CreateLeadInput,
  type CreateUserInput,
  type PopulatedLeadRecord,
} from '@/server/repositories/lead.repository';
import { logger } from '@/server/utils/logger';
import { getDateRangeBounds } from '@/server/utils/timezone';
import type {
  LeadsQueryInput,
  NormalizedLeadSubmission,
} from '@/server/validators/lead.validator';

export interface SubmitLeadResult {
  ignored: boolean;
  deduplicated?: boolean;
  userStatus?: 'new' | 'existing';
  leadId?: string;
  userId?: string;
}

export interface PaginatedLeadsResult {
  data: PopulatedLeadRecord[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  filters: {
    range: LeadsQueryInput['range'];
    timezone: string;
    startDate: string;
    endDate: string;
    category?: LeadsQueryInput['category'];
  };
}

export class LeadService {
  private readonly repository: LeadRepository;

  constructor(repository: LeadRepository) {
    this.repository = repository;
  }

  async submitLead(data: NormalizedLeadSubmission): Promise<SubmitLeadResult> {
    if (data.honeypotTriggered) {
      logger.info({ kind: data.kind }, 'Honeypot triggered; skipping persistence');
      return {
        ignored: true,
      };
    }

    const userData: CreateUserInput = {
      name: data.name,
      email: data.email,
      phone: data.phone,
      countryCode: data.countryCode,
      timezone: data.timezone,
      ...(data.kind === 'quote'
        ? {
            city: data.city,
            latestMonthlyBill: data.monthlyBill,
          }
        : {
            pincode: data.pincode,
            latestPlantCategory: data.plantCategory,
          }),
    };

    const leadData: CreateLeadInput =
      data.kind === 'quote'
        ? {
            idempotencyKey: data.idempotencyKey,
            monthlyBill: data.monthlyBill,
          }
        : {
            idempotencyKey: data.idempotencyKey,
            plantCategory: data.plantCategory,
            requirementDetails: data.requirementDetails,
          };

    const campaignData: CreateCampaignInput = {
      route: data.route,
      utm_source: data.attribution.utm.utm_source,
      utm_medium: data.attribution.utm.utm_medium,
      utm_campaign: data.attribution.utm.utm_campaign,
      utm_content: data.attribution.utm.utm_content,
      utm_term: data.attribution.utm.utm_term,
    };

    const result = await this.repository.upsertLeadSubmission(
      userData,
      leadData,
      campaignData,
    );

    logger.info(
      {
        kind: data.kind,
        userStatus: result.userStatus,
        deduplicated: result.deduplicated,
        leadId: String(result.lead._id),
      },
      'Solar lead submission persisted',
    );

    return {
      ignored: false,
      deduplicated: result.deduplicated,
      userStatus: result.userStatus,
      leadId: String(result.lead._id),
      userId: String(result.user._id),
    };
  }

  async getLeads(query: LeadsQueryInput): Promise<PaginatedLeadsResult> {
    const { start, end } = getDateRangeBounds(
      query.range,
      query.startDate,
      query.endDate,
      query.timezone,
    );

    logger.info(
      {
        range: query.range,
        timezone: query.timezone,
        category: query.category,
        start: start.toISOString(),
        end: end.toISOString(),
      },
      'Fetching solar leads',
    );

    const { data, total } = await this.repository.findLeadsPaginated({
      start,
      end,
      category: query.category,
      page: query.page,
      limit: query.limit,
    });

    return {
      data,
      pagination: {
        total,
        page: query.page,
        limit: query.limit,
        totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
      },
      filters: {
        range: query.range,
        timezone: query.timezone,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        ...(query.category ? { category: query.category } : {}),
      },
    };
  }
}
