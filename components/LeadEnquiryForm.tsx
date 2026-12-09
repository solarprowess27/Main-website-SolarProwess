"use client";

import { useRef, useState, type FormEvent } from "react";
import { clearConsumedAttribution, resolveFormAttribution } from "@/lib/attribution";
import {
  createSubmissionSignature,
  FIELD_LIMITS,
  PLANT_CATEGORIES,
  validateLeadForm,
  type LeadFormErrors,
  type LeadFormField,
  type LeadFormValues,
} from "@/lib/validation";

const CATEGORY_OPTIONS: readonly { value: string; label: string }[] = [
  { value: PLANT_CATEGORIES[0], label: "Residential Solar (1 kW - 10 kW+)" },
  {
    value: PLANT_CATEGORIES[1],
    label: "Commercial Solar (Offices, Warehouses, Schools)",
  },
  {
    value: PLANT_CATEGORIES[2],
    label: "Industrial Solar Solutions (100 kW+)",
  },
  {
    value: PLANT_CATEGORIES[3],
    label: "Agricultural Solar (Solar Pumps & Farms)",
  },
  {
    value: PLANT_CATEGORIES[4],
    label: "Government Subsidy Assistance",
  },
];

const LEAD_FIELD_ORDER: readonly LeadFormField[] = [
  "name",
  "phone",
  "email",
  "pincode",
  "category",
  "details",
];

const SUCCESS_MESSAGE = "Thank you! Your solar quote request has been submitted.";
const DUPLICATE_MESSAGE =
  "Your quote request has already been submitted. Edit any field to send another enquiry.";

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

interface SignupApiResponse {
  success?: boolean;
  message?: string;
  code?: string;
  errors?: Record<string, string>;
  data?: {
    ignored?: boolean;
    deduplicated?: boolean;
  };
}

function mapServerLeadErrors(serverErrors?: Record<string, string>): LeadFormErrors {
  if (!serverErrors) return {};
  const mapped: LeadFormErrors = {};
  if (serverErrors.name) mapped.name = serverErrors.name;
  if (serverErrors.phone ?? serverErrors.mobile) {
    mapped.phone = serverErrors.phone ?? serverErrors.mobile;
  }
  if (serverErrors.email) mapped.email = serverErrors.email;
  if (serverErrors.pincode) mapped.pincode = serverErrors.pincode;
  if (serverErrors.category ?? serverErrors.plantCategory) {
    mapped.category = serverErrors.category ?? serverErrors.plantCategory;
  }
  if (serverErrors.details ?? serverErrors.requirementDetails) {
    mapped.details = serverErrors.details ?? serverErrors.requirementDetails;
  }
  return mapped;
}

export function LeadEnquiryForm() {
  const nameRef = useRef<HTMLInputElement | null>(null);
  const phoneRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const pincodeRef = useRef<HTMLInputElement | null>(null);
  const categoryRef = useRef<HTMLSelectElement | null>(null);
  const detailsRef = useRef<HTMLTextAreaElement | null>(null);
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());

  const [values, setValues] = useState<LeadFormValues>({
    name: "",
    phone: "",
    email: "",
    pincode: "",
    category: "",
    details: "",
    website: "",
  });
  const [errors, setErrors] = useState<LeadFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastSubmittedSignature, setLastSubmittedSignature] = useState<string | null>(
    null,
  );

  const handleFieldChange = (field: keyof LeadFormValues, nextValue: string) => {
    const nextValues = { ...values, [field]: nextValue };
    setValues(nextValues);
    setSuccessMessage(null);
    setSubmitError(null);
    setLastSubmittedSignature(null);
    idempotencyKeyRef.current = generateIdempotencyKey();

    if (field !== "website" && errors[field]) {
      const validation = validateLeadForm(nextValues);
      setErrors((prev) => ({
        ...prev,
        [field]: validation.errors[field],
      }));
    }
  };

  const focusField = (field: LeadFormField) => {
    const map: Record<
      LeadFormField,
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null
    > = {
      name: nameRef.current,
      phone: phoneRef.current,
      email: emailRef.current,
      pincode: pincodeRef.current,
      category: categoryRef.current,
      details: detailsRef.current,
    };
    map[field]?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || isSubmitting) {
      return;
    }

    const validation = validateLeadForm(values);
    setValues(validation.normalized);
    setSubmitError(null);

    if (validation.honeypotTriggered) {
      setErrors({});
      setSuccessMessage(null);
      return;
    }

    if (!validation.isValid) {
      setErrors(validation.errors);
      setSuccessMessage(null);
      const firstInvalid = LEAD_FIELD_ORDER.find((f) => validation.errors[f]);
      if (firstInvalid) {
        focusField(firstInvalid);
      }
      return;
    }

    setErrors({});
    const signature = createSubmissionSignature({
      name: validation.normalized.name,
      phone: validation.normalized.phone,
      email: validation.normalized.email,
      pincode: validation.normalized.pincode,
      category: validation.normalized.category,
      details: validation.normalized.details,
    });

    if (lastSubmittedSignature === signature) {
      setSuccessMessage(DUPLICATE_MESSAGE);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSuccessMessage(null);

    const consumedSnapshot = resolveFormAttribution();

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: validation.normalized.name,
          phone: validation.normalized.phone,
          email: validation.normalized.email,
          pincode: validation.normalized.pincode,
          category: validation.normalized.category,
          details: validation.normalized.details,
          website: values.website ?? "",
          route: typeof window !== "undefined" ? window.location.pathname || "/" : "/",
          idempotencyKey: idempotencyKeyRef.current,
          attribution: consumedSnapshot
            ? { params: consumedSnapshot.params }
            : undefined,
        }),
      });

      let payload: SignupApiResponse | null = null;
      try {
        payload = (await response.json()) as SignupApiResponse;
      } catch {
        payload = null;
      }

      if (!response.ok || !payload?.success) {
        if (response.status === 400 && payload?.errors) {
          const mapped = mapServerLeadErrors(payload.errors);
          if (Object.keys(mapped).length > 0) {
            setErrors(mapped);
            const firstInvalid = LEAD_FIELD_ORDER.find((f) => mapped[f]);
            if (firstInvalid) {
              focusField(firstInvalid);
            }
          }
        }
        setSubmitError(
          payload?.message ||
            "Unable to submit your request right now. Please try again.",
        );
        return;
      }

      if (!payload.data?.ignored) {
        clearConsumedAttribution(consumedSnapshot);
      }

      setLastSubmittedSignature(signature);
      setSuccessMessage(SUCCESS_MESSAGE);
    } catch {
      setSubmitError(
        "Network error while submitting your request. Your entries are preserved—please try again.",
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const inputBaseClass =
    "w-full px-4 py-3 rounded-xl bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/60 font-body-sm text-body-sm border border-emerald-100 focus:border-emerald-500 focus:bg-white focus:outline-none transition-all";

  return (
    <form className="space-y-4" id="lead-form" noValidate onSubmit={handleSubmit}>
      <div className="sp-honeypot" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website ?? ""}
          onChange={(e) => handleFieldChange("website", e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            className="block font-label-md text-label-md text-on-surface font-semibold mb-1.5"
            htmlFor="enquiry-0"
          >
            Your Name *
          </label>
          <input
            ref={nameRef}
            id="enquiry-0"
            name="name"
            className={inputBaseClass}
            placeholder="Your full name"
            autoComplete="name"
            maxLength={FIELD_LIMITS.nameMax}
            required
            value={values.name}
            onChange={(e) => handleFieldChange("name", e.target.value)}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "enquiry-err-name" : undefined}
          />
          {errors.name && (
            <small id="enquiry-err-name" className="sp-field-error" aria-live="polite">
              {errors.name}
            </small>
          )}
        </div>
        <div>
          <label
            className="block font-label-md text-label-md text-on-surface font-semibold mb-1.5"
            htmlFor="enquiry-1"
          >
            Phone Number *
          </label>
          <input
            ref={phoneRef}
            id="enquiry-1"
            name="phone"
            className={inputBaseClass}
            placeholder="Your mobile number"
            autoComplete="tel"
            maxLength={FIELD_LIMITS.phoneMax}
            required
            type="tel"
            value={values.phone}
            onChange={(e) => handleFieldChange("phone", e.target.value)}
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "enquiry-err-phone" : undefined}
          />
          {errors.phone && (
            <small id="enquiry-err-phone" className="sp-field-error" aria-live="polite">
              {errors.phone}
            </small>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            className="block font-label-md text-label-md text-on-surface font-semibold mb-1.5"
            htmlFor="enquiry-2"
          >
            Email *
          </label>
          <input
            ref={emailRef}
            id="enquiry-2"
            name="email"
            className={inputBaseClass}
            placeholder="Your email address"
            autoComplete="email"
            maxLength={FIELD_LIMITS.emailMax}
            required
            type="email"
            value={values.email}
            onChange={(e) => handleFieldChange("email", e.target.value)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "enquiry-err-email" : undefined}
          />
          {errors.email && (
            <small id="enquiry-err-email" className="sp-field-error" aria-live="polite">
              {errors.email}
            </small>
          )}
        </div>
        <div>
          <label
            className="block font-label-md text-label-md text-on-surface font-semibold mb-1.5"
            htmlFor="enquiry-3"
          >
            Pincode *
          </label>
          <input
            ref={pincodeRef}
            id="enquiry-3"
            name="pincode"
            className={inputBaseClass}
            placeholder="6-digit PIN code"
            autoComplete="postal-code"
            inputMode="numeric"
            maxLength={10}
            required
            type="text"
            value={values.pincode}
            onChange={(e) => handleFieldChange("pincode", e.target.value)}
            aria-invalid={Boolean(errors.pincode)}
            aria-describedby={errors.pincode ? "enquiry-err-pincode" : undefined}
          />
          {errors.pincode && (
            <small id="enquiry-err-pincode" className="sp-field-error" aria-live="polite">
              {errors.pincode}
            </small>
          )}
        </div>
      </div>

      <div>
        <label
          className="block font-label-md text-label-md text-on-surface font-semibold mb-1.5"
          htmlFor="enquiry-4"
        >
          Select Plant Category *
        </label>
        <select
          ref={categoryRef}
          id="enquiry-4"
          name="category"
          className="w-full px-4 py-3 rounded-xl bg-surface-container-low text-on-surface font-body-sm text-body-sm border border-emerald-100 focus:border-emerald-500 focus:bg-white focus:outline-none transition-all"
          required
          value={values.category}
          onChange={(e) => handleFieldChange("category", e.target.value)}
          aria-invalid={Boolean(errors.category)}
          aria-describedby={errors.category ? "enquiry-err-category" : undefined}
        >
          <option value="">Select Plant Category</option>
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {errors.category && (
          <small id="enquiry-err-category" className="sp-field-error" aria-live="polite">
            {errors.category}
          </small>
        )}
      </div>

      <div>
        <label
          className="block font-label-md text-label-md text-on-surface font-semibold mb-1.5"
          htmlFor="enquiry-5"
        >
          Requirement Details *
        </label>
        <textarea
          ref={detailsRef}
          id="enquiry-5"
          name="details"
          className={inputBaseClass}
          placeholder="Tell us about your roof area or monthly bill..."
          maxLength={FIELD_LIMITS.detailsMax}
          required
          rows={3}
          value={values.details}
          onChange={(e) => handleFieldChange("details", e.target.value)}
          aria-invalid={Boolean(errors.details)}
          aria-describedby={errors.details ? "enquiry-err-details" : undefined}
        />
        {errors.details && (
          <small id="enquiry-err-details" className="sp-field-error" aria-live="polite">
            {errors.details}
          </small>
        )}
      </div>

      <button
        className="w-full py-4 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 hover:from-emerald-500 hover:to-teal-800 disabled:opacity-60 disabled:cursor-not-allowed text-white font-label-lg text-label-lg font-bold shadow-xl hover:shadow-2xl hover:shadow-emerald-600/30 active:scale-98 transition-all duration-300 flex items-center justify-center gap-2 group"
        type="submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        <span>{isSubmitting ? "Submitting..." : "Submit Free Quote Request"}</span>
        <svg
          aria-hidden="true"
          className="ui-icon text-[20px] group-hover:translate-x-1 transition-transform"
          viewBox="0 0 24 24"
        >
          <use href="#sp-icon-send" />
        </svg>
      </button>

      {submitError && (
        <div
          id="form-error"
          role="alert"
          className="p-4 rounded-xl bg-amber-100/70 border border-amber-300 text-[#97311c] font-body-sm text-body-sm text-center"
        >
          {submitError}
        </div>
      )}

      <div
        className={`${
          successMessage ? "flex" : "hidden"
        } p-4 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-950 font-body-sm text-body-sm text-center items-center justify-center gap-2`}
        id="form-success"
        role="status"
      >
        <svg aria-hidden="true" className="ui-icon text-emerald-700" viewBox="0 0 24 24">
          <use href="#sp-icon-check_circle" />
        </svg>
        <span>{successMessage ?? SUCCESS_MESSAGE}</span>
      </div>
    </form>
  );
}
