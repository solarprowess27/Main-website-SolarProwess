import { z } from 'zod';
import {
  UTM_KEYS,
  UTM_MAX_VALUE_LENGTH,
  type UtmKey,
  type UtmParams,
} from '@/lib/attribution';
import {
  isHoneypotTriggered,
  PLANT_CATEGORIES,
  validateLeadForm,
  validateQuoteForm,
  type PlantCategory,
} from '@/lib/validation';
import {
  DEFAULT_COUNTRY_CODE,
  DEFAULT_ROUTE,
  DEFAULT_TIMEZONE,
} from '@/server/config/constants';
import {
  getDateRangeBounds,
  isValidDateInput,
  isValidTimeZone,
  type DateRangePreset,
} from '@/server/utils/timezone';

const UtmOptionalString = z
  .string()
  .trim()
  .nullish()
  .transform((val) => {
    if (!val) return undefined;
    return val.slice(0, UTM_MAX_VALUE_LENGTH);
  });

const OptionalMetaString = z
  .string()
  .trim()
  .max(256)
  .nullish()
  .transform((val) => val || undefined);

const AttributionParamsInputSchema = z
  .object({
    params: z
      .object({
        utm_source: UtmOptionalString,
        utm_medium: UtmOptionalString,
        utm_campaign: UtmOptionalString,
        utm_content: UtmOptionalString,
        utm_term: UtmOptionalString,
      })
      .nullish(),
  })
  .nullish();

const CommonLeadMetaSchema = z.object({
  route: z
    .string()
    .trim()
    .max(256)
    .nullish()
    .transform((val) => val || DEFAULT_ROUTE),
  countryCode: z
    .string()
    .trim()
    .max(10)
    .nullish()
    .transform((val) => val || DEFAULT_COUNTRY_CODE),
  timezone: z
    .string()
    .trim()
    .max(64)
    .nullish()
    .transform((val) => val || DEFAULT_TIMEZONE),
  website: z
    .string()
    .max(500)
    .nullish()
    .transform((val) => val ?? undefined),
  attribution: AttributionParamsInputSchema,
  utm_source: UtmOptionalString,
  utm_medium: UtmOptionalString,
  utm_campaign: UtmOptionalString,
  utm_content: UtmOptionalString,
  utm_term: UtmOptionalString,
  platform: OptionalMetaString,
  gclid: OptionalMetaString,
  fbclid: OptionalMetaString,
  fbp: OptionalMetaString,
  fbc: OptionalMetaString,
  matchtype: OptionalMetaString,
  network: OptionalMetaString,
  device: OptionalMetaString,
  keyword: OptionalMetaString,
  placement: OptionalMetaString,
  campaignid: OptionalMetaString,
  adgroupid: OptionalMetaString,
});

const RawQuoteModalSchema = CommonLeadMetaSchema.extend({
  name: z.string().default(''),
  email: z.string().default(''),
  mobile: z.string().optional(),
  phone: z.string().optional(),
  city: z.string().default(''),
  bill: z.union([z.string(), z.number()]).optional(),
  monthlyBill: z.union([z.string(), z.number()]).optional(),
});

const RawLeadEnquirySchema = CommonLeadMetaSchema.extend({
  name: z.string().default(''),
  phone: z.string().optional(),
  mobile: z.string().optional(),
  email: z.string().default(''),
  pincode: z.string().default(''),
  category: z.string().optional(),
  plantCategory: z.string().optional(),
  details: z.string().optional(),
  requirementDetails: z.string().optional(),
});

export interface AttributionInputNormalized {
  utm: UtmParams;
  platform?: string;
  gclid?: string;
  fbclid?: string;
  fbp?: string;
  fbc?: string;
  matchtype?: string;
  network?: string;
  device?: string;
  keyword?: string;
  placement?: string;
  campaignid?: string;
  adgroupid?: string;
}

export interface NormalizedQuoteSubmission {
  honeypotTriggered: boolean;
  kind: 'quote';
  name: string;
  email: string;
  phone: string;
  city: string;
  monthlyBill: number;
  countryCode: string;
  timezone: string;
  route: string;
  attribution: AttributionInputNormalized;
}

export interface NormalizedEnquirySubmission {
  honeypotTriggered: boolean;
  kind: 'enquiry';
  name: string;
  email: string;
  phone: string;
  pincode: string;
  plantCategory: PlantCategory;
  requirementDetails: string;
  countryCode: string;
  timezone: string;
  route: string;
  attribution: AttributionInputNormalized;
}

export type NormalizedLeadSubmission =
  | NormalizedQuoteSubmission
  | NormalizedEnquirySubmission;

export type LeadValidationResult =
  | { success: true; data: NormalizedLeadSubmission }
  | { success: false; message: string; errors: Record<string, string> };

/**
 * Strips formatting and optional Indian prefix (+91 / 91 / 0) to canonical 10-digit mobile.
 */
export function normalizeIndianPhoneDigits(raw: string): string {
  const compact = raw.trim().replace(/[ ()-]/g, '');
  if (compact.startsWith('+91')) {
    return compact.slice(3);
  }
  if (compact.startsWith('91') && compact.length === 12) {
    return compact.slice(2);
  }
  if (compact.startsWith('0') && compact.length === 11) {
    return compact.slice(1);
  }
  return compact;
}

function isEnquiryPayload(record: Record<string, unknown>): boolean {
  return (
    'pincode' in record ||
    'category' in record ||
    'plantCategory' in record ||
    'details' in record ||
    'requirementDetails' in record
  );
}

function isQuotePayload(record: Record<string, unknown>): boolean {
  return 'city' in record || 'bill' in record || 'monthlyBill' in record;
}

function buildAttributionInput(
  meta: z.infer<typeof CommonLeadMetaSchema>,
): AttributionInputNormalized {
  const utm: UtmParams = {};
  for (const key of UTM_KEYS) {
    const val = meta.attribution?.params?.[key] ?? meta[key as UtmKey];
    if (val) {
      utm[key] = val;
    }
  }

  return {
    utm,
    platform: meta.platform,
    gclid: meta.gclid,
    fbclid: meta.fbclid,
    fbp: meta.fbp,
    fbc: meta.fbc,
    matchtype: meta.matchtype,
    network: meta.network,
    device: meta.device,
    keyword: meta.keyword,
    placement: meta.placement,
    campaignid: meta.campaignid,
    adgroupid: meta.adgroupid,
  };
}

function toBillString(value: string | number | undefined): string {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? String(value) : '';
  }
  return value ?? '';
}

function formatZodIssues(issues: z.ZodIssue[]): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of issues) {
    const path = issue.path.join('.') || 'form';
    if (!fieldErrors[path]) {
      fieldErrors[path] = issue.message;
    }
  }
  return fieldErrors;
}

/**
 * Validates and normalizes submissions from both QuoteModal and LeadEnquiryForm,
 * reusing the exact domain rules from lib/validation.ts.
 */
export function validateLeadSubmissionPayload(rawBody: unknown): LeadValidationResult {
  if (typeof rawBody !== 'object' || rawBody === null || Array.isArray(rawBody)) {
    return {
      success: false,
      message: 'Please check your submission fields and try again.',
      errors: { form: 'Request body must be a JSON object.' },
    };
  }

  const record = rawBody as Record<string, unknown>;
  const enquiryMode = isEnquiryPayload(record) || !isQuotePayload(record);

  if (enquiryMode) {
    const parsed = RawLeadEnquirySchema.safeParse(record);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Please check your enquiry details and try again.',
        errors: formatZodIssues(parsed.error.issues),
      };
    }

    const data = parsed.data;
    const attribution = buildAttributionInput(data);

    if (isHoneypotTriggered(data.website)) {
      return {
        success: true,
        data: {
          honeypotTriggered: true,
          kind: 'enquiry',
          name: '',
          email: '',
          phone: '',
          pincode: '',
          plantCategory: PLANT_CATEGORIES[0],
          requirementDetails: '',
          countryCode: data.countryCode,
          timezone: data.timezone,
          route: data.route,
          attribution,
        },
      };
    }

    const leadCheck = validateLeadForm({
      name: data.name,
      phone: data.phone ?? data.mobile ?? '',
      email: data.email,
      pincode: data.pincode,
      category: data.category ?? data.plantCategory ?? '',
      details: data.details ?? data.requirementDetails ?? '',
      website: data.website,
    });

    if (!leadCheck.isValid) {
      return {
        success: false,
        message: 'Please check your enquiry details and try again.',
        errors: leadCheck.errors as Record<string, string>,
      };
    }

    return {
      success: true,
      data: {
        honeypotTriggered: false,
        kind: 'enquiry',
        name: leadCheck.normalized.name,
        email: leadCheck.normalized.email.toLowerCase(),
        phone: normalizeIndianPhoneDigits(leadCheck.normalized.phone),
        pincode: leadCheck.normalized.pincode,
        plantCategory: leadCheck.normalized.category as PlantCategory,
        requirementDetails: leadCheck.normalized.details,
        countryCode: data.countryCode,
        timezone: data.timezone,
        route: data.route,
        attribution,
      },
    };
  }

  const parsed = RawQuoteModalSchema.safeParse(record);
  if (!parsed.success) {
    return {
      success: false,
      message: 'Please check your quote details and try again.',
      errors: formatZodIssues(parsed.error.issues),
    };
  }

  const data = parsed.data;
  const attribution = buildAttributionInput(data);

  if (isHoneypotTriggered(data.website)) {
    return {
      success: true,
      data: {
        honeypotTriggered: true,
        kind: 'quote',
        name: '',
        email: '',
        phone: '',
        city: '',
        monthlyBill: 0,
        countryCode: data.countryCode,
        timezone: data.timezone,
        route: data.route,
        attribution,
      },
    };
  }

  const quoteCheck = validateQuoteForm({
    name: data.name,
    email: data.email,
    mobile: data.mobile ?? data.phone ?? '',
    city: data.city,
    bill: toBillString(data.bill ?? data.monthlyBill),
    website: data.website,
  });

  if (!quoteCheck.isValid) {
    return {
      success: false,
      message: 'Please check your quote details and try again.',
      errors: quoteCheck.errors as Record<string, string>,
    };
  }

  return {
    success: true,
    data: {
      honeypotTriggered: false,
      kind: 'quote',
      name: quoteCheck.normalized.name,
      email: quoteCheck.normalized.email.toLowerCase(),
      phone: normalizeIndianPhoneDigits(quoteCheck.normalized.mobile),
      city: quoteCheck.normalized.city,
      monthlyBill: Math.round(Number(quoteCheck.normalized.bill) * 100) / 100,
      countryCode: data.countryCode,
      timezone: data.timezone,
      route: data.route,
      attribution,
    },
  };
}

export interface LeadsQueryInput {
  range: DateRangePreset;
  startDate?: string;
  endDate?: string;
  timezone: string;
  category?: PlantCategory;
  page: number;
  limit: number;
}

export const LeadsQuerySchema: z.ZodType<LeadsQueryInput> = z
  .object({
    range: z.enum(['today', 'yesterday', '7days', '1month', 'custom']).default('today'),
    startDate: z.string().trim().optional(),
    endDate: z.string().trim().optional(),
    timezone: z
      .string()
      .trim()
      .default(DEFAULT_TIMEZONE)
      .refine((tz) => isValidTimeZone(tz), {
        message: 'Invalid IANA timezone.',
      }),
    category: z.enum(PLANT_CATEGORIES).optional(),
    page: z
      .string()
      .regex(/^\d+$/)
      .default('1')
      .transform(Number)
      .refine((val) => val >= 1, { message: 'page must be at least 1.' }),
    limit: z
      .string()
      .regex(/^\d+$/)
      .default('10')
      .transform(Number)
      .refine((val) => val >= 1 && val <= 100, {
        message: 'limit must be between 1 and 100.',
      }),
  })
  .refine(
    (data) => {
      if (data.range === 'custom') {
        return Boolean(data.startDate && data.endDate);
      }
      return true;
    },
    {
      message: "startDate and endDate are required when range is 'custom'.",
      path: ['range'],
    },
  )
  .refine(
    (data) => !data.startDate || isValidDateInput(data.startDate, data.timezone),
    {
      message: 'Invalid startDate.',
      path: ['startDate'],
    },
  )
  .refine(
    (data) => !data.endDate || isValidDateInput(data.endDate, data.timezone),
    {
      message: 'Invalid endDate.',
      path: ['endDate'],
    },
  )
  .refine(
    (data) => {
      if (data.range === 'custom' && data.startDate && data.endDate) {
        if (
          !isValidDateInput(data.startDate, data.timezone) ||
          !isValidDateInput(data.endDate, data.timezone)
        ) {
          return true;
        }
        const { start, end } = getDateRangeBounds(
          'custom',
          data.startDate,
          data.endDate,
          data.timezone,
        );
        return start.getTime() <= end.getTime();
      }
      return true;
    },
    {
      message: 'startDate must be before or equal to endDate.',
      path: ['startDate'],
    },
  );
