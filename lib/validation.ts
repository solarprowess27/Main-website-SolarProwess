export const PLANT_CATEGORIES = [
  "Residential Solar",
  "Commercial Solar",
  "Industrial Solar Solutions",
  "Agricultural Solar",
  "Government Subsidy Assistance",
] as const;

export type PlantCategory = (typeof PLANT_CATEGORIES)[number];

const PLANT_CATEGORY_SET: ReadonlySet<string> = new Set(PLANT_CATEGORIES);

export const FIELD_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  cityMin: 2,
  cityMax: 80,
  emailMax: 254,
  phoneMax: 18,
  pincodeLength: 6,
  detailsMin: 2,
  detailsMax: 1000,
  billMaxLength: 14,
} as const;

const UNICODE_NAME_REGEX = /^[\p{L}\p{M} .’'-]+$/u;
const HAS_LETTER_REGEX = /\p{L}/u;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^(?:[+]91|91|0)?[6-9]\d{9}$/;
const PINCODE_REGEX = /^[1-9]\d{5}$/;
const BILL_DECIMAL_REGEX = /^\d+(?:\.\d{1,2})?$/;

export interface LeadFormValues {
  name: string;
  phone: string;
  email: string;
  pincode: string;
  category: string;
  details: string;
  website?: string;
}

export type LeadFormField = "name" | "phone" | "email" | "pincode" | "category" | "details";
export type LeadFormErrors = Partial<Record<LeadFormField, string>>;

export interface QuoteFormValues {
  name: string;
  email: string;
  mobile: string;
  city: string;
  bill: string;
  website?: string;
}

export type QuoteFormField = "name" | "email" | "mobile" | "city" | "bill";
export type QuoteFormErrors = Partial<Record<QuoteFormField, string>>;

function validateUnicodeText(
  raw: string,
  label: string,
  minLength: number,
  maxLength: number,
): string | undefined {
  const value = raw.trim();
  if (!value) {
    return `${label} is required.`;
  }
  if (value.length < minLength || value.length > maxLength) {
    return `${label} must be between ${minLength} and ${maxLength} characters.`;
  }
  if (!UNICODE_NAME_REGEX.test(value) || !HAS_LETTER_REGEX.test(value)) {
    return `Please enter a valid ${label.toLowerCase()}.`;
  }
  return undefined;
}

export function validateEmail(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) {
    return "Email address is required.";
  }
  if (value.length > FIELD_LIMITS.emailMax) {
    return `Email address must be ${FIELD_LIMITS.emailMax} characters or fewer.`;
  }
  if (!EMAIL_REGEX.test(value)) {
    return "Enter a valid email address.";
  }
  return undefined;
}

export function validateIndianPhone(raw: string, label = "mobile number"): string | undefined {
  const value = raw.trim();
  if (!value) {
    return `Please enter a ${label}.`;
  }
  if (value.length > FIELD_LIMITS.phoneMax) {
    return `Phone number must be ${FIELD_LIMITS.phoneMax} characters or fewer.`;
  }
  const normalized = value.replace(/[ ()-]/g, "");
  if (!INDIAN_MOBILE_REGEX.test(normalized)) {
    return `Enter a valid Indian ${label}.`;
  }
  return undefined;
}

export function validatePincode(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) {
    return "PIN code is required.";
  }
  if (!PINCODE_REGEX.test(value)) {
    return "Enter a valid 6-digit Indian PIN code.";
  }
  return undefined;
}

export function validatePlantCategory(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) {
    return "Please select a plant category.";
  }
  if (!PLANT_CATEGORY_SET.has(value)) {
    return "Please select a valid plant category.";
  }
  return undefined;
}

export function validateRequirementDetails(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) {
    return "Requirement details are required.";
  }
  if (value.length < FIELD_LIMITS.detailsMin || value.length > FIELD_LIMITS.detailsMax) {
    return `Requirement details must be between ${FIELD_LIMITS.detailsMin} and ${FIELD_LIMITS.detailsMax} characters.`;
  }
  return undefined;
}

export function validateMonthlyBill(raw: string): string | undefined {
  const value = raw.trim();
  if (!value) {
    return "This field is required.";
  }
  if (value.length > FIELD_LIMITS.billMaxLength || !BILL_DECIMAL_REGEX.test(value)) {
    return "Enter a bill amount of ₹0 or more, with up to two decimal places.";
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return "Enter a bill amount of ₹0 or more, with up to two decimal places.";
  }
  return undefined;
}

export function isHoneypotTriggered(honeypot?: string): boolean {
  return typeof honeypot === "string" && honeypot.trim().length > 0;
}

export function normalizeLeadFormValues(values: LeadFormValues): LeadFormValues {
  return {
    name: values.name.trim(),
    phone: values.phone.trim(),
    email: values.email.trim(),
    pincode: values.pincode.trim(),
    category: values.category.trim(),
    details: values.details.trim(),
    website: values.website ?? "",
  };
}

export function validateLeadForm(values: LeadFormValues): {
  isValid: boolean;
  honeypotTriggered: boolean;
  normalized: LeadFormValues;
  errors: LeadFormErrors;
} {
  const normalized = normalizeLeadFormValues(values);
  const honeypotTriggered = isHoneypotTriggered(values.website);
  const errors: LeadFormErrors = {};

  const nameErr = validateUnicodeText(
    normalized.name,
    "Your Name",
    FIELD_LIMITS.nameMin,
    FIELD_LIMITS.nameMax,
  );
  if (nameErr) errors.name = nameErr;

  const phoneErr = validateIndianPhone(normalized.phone, "phone number");
  if (phoneErr) errors.phone = phoneErr;

  const emailErr = validateEmail(normalized.email);
  if (emailErr) errors.email = emailErr;

  const pincodeErr = validatePincode(normalized.pincode);
  if (pincodeErr) errors.pincode = pincodeErr;

  const categoryErr = validatePlantCategory(normalized.category);
  if (categoryErr) errors.category = categoryErr;

  const detailsErr = validateRequirementDetails(normalized.details);
  if (detailsErr) errors.details = detailsErr;

  return {
    isValid: !honeypotTriggered && Object.keys(errors).length === 0,
    honeypotTriggered,
    normalized,
    errors,
  };
}

export function normalizeQuoteFormValues(values: QuoteFormValues): QuoteFormValues {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    mobile: values.mobile.trim(),
    city: values.city.trim(),
    bill: values.bill.trim(),
    website: values.website ?? "",
  };
}

export function validateQuoteForm(values: QuoteFormValues): {
  isValid: boolean;
  honeypotTriggered: boolean;
  normalized: QuoteFormValues;
  errors: QuoteFormErrors;
} {
  const normalized = normalizeQuoteFormValues(values);
  const honeypotTriggered = isHoneypotTriggered(values.website);
  const errors: QuoteFormErrors = {};

  const nameErr = validateUnicodeText(
    normalized.name,
    "Full name",
    FIELD_LIMITS.nameMin,
    FIELD_LIMITS.nameMax,
  );
  if (nameErr) errors.name = nameErr;

  const emailErr = validateEmail(normalized.email);
  if (emailErr) errors.email = emailErr;

  const mobileErr = validateIndianPhone(normalized.mobile, "mobile number");
  if (mobileErr) errors.mobile = mobileErr;

  const cityErr = validateUnicodeText(
    normalized.city,
    "City",
    FIELD_LIMITS.cityMin,
    FIELD_LIMITS.cityMax,
  );
  if (cityErr) errors.city = cityErr;

  const billErr = validateMonthlyBill(normalized.bill);
  if (billErr) errors.bill = billErr;

  return {
    isValid: !honeypotTriggered && Object.keys(errors).length === 0,
    honeypotTriggered,
    normalized,
    errors,
  };
}

export function createSubmissionSignature(values: Record<string, string | undefined>): string {
  return JSON.stringify(
    Object.keys(values)
      .sort()
      .map((key) => [key, (values[key] ?? "").trim()]),
  );
}
