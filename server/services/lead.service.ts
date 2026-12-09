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
  constructor(private readonly repository: LeadRepository) {}

  async submitLead(
    data: NormalizedLeadSubmission,
    clientIp?: string,
    userAgent?: string,
  ): Promise<SubmitLeadResult> {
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
            monthlyBill: data.monthlyBill,
          }
        : {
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
      platform: data.attribution.platform,
      gclid: data.attribution.gclid,
      fbclid: data.attribution.fbclid,
      fbp: data.attribution.fbp,
      fbc: data.attribution.fbc,
      matchtype: data.attribution.matchtype,
      network: data.attribution.network,
      device: data.attribution.device,
      keyword: data.attribution.keyword,
      placement: data.attribution.placement,
      campaignid: data.attribution.campaignid,
      adgroupid: data.attribution.adgroupid,
      clientIp,
      userAgent,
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
        leadId: String(result.lead._id),
      },
      'Solar lead submission persisted',
    );

    return {
      ignored: false,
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
