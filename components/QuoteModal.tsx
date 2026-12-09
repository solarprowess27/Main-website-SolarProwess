"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { clearConsumedAttribution, resolveFormAttribution } from "@/lib/attribution";
import {
  createSubmissionSignature,
  FIELD_LIMITS,
  validateQuoteForm,
  type QuoteFormErrors,
  type QuoteFormField,
  type QuoteFormValues,
} from "@/lib/validation";

export interface QuoteModalHandle {
  prefillBill: (billValue: string) => void;
  resetStatus: () => void;
}

interface QuoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SUCCESS_STATUS = "Thank you! Your solar quote request has been submitted.";
const DUPLICATE_STATUS =
  "Your quote request has already been submitted. Update any field to send another request.";

const QUOTE_FIELD_ORDER: readonly QuoteFormField[] = [
  "name",
  "email",
  "mobile",
  "city",
  "bill",
];

function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

interface SignupApiResponse {
  success?: boolean;
  message?: string;
  errors?: Record<string, string>;
  data?: {
    ignored?: boolean;
  };
}

function mapServerQuoteErrors(serverErrors?: Record<string, string>): QuoteFormErrors {
  if (!serverErrors) return {};
  const mapped: QuoteFormErrors = {};
  if (serverErrors.name) mapped.name = serverErrors.name;
  if (serverErrors.email) mapped.email = serverErrors.email;
  if (serverErrors.mobile ?? serverErrors.phone) {
    mapped.mobile = serverErrors.mobile ?? serverErrors.phone;
  }
  if (serverErrors.city) mapped.city = serverErrors.city;
  if (serverErrors.bill ?? serverErrors.monthlyBill) {
    mapped.bill = serverErrors.bill ?? serverErrors.monthlyBill;
  }
  return mapped;
}

export const QuoteModal = forwardRef<QuoteModalHandle, QuoteModalProps>(function QuoteModal(
  { isOpen, onClose },
  ref,
) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const mobileInputRef = useRef<HTMLInputElement | null>(null);
  const cityInputRef = useRef<HTMLInputElement | null>(null);
  const billInputRef = useRef<HTMLInputElement | null>(null);
  const submittingRef = useRef(false);
  const idempotencyKeyRef = useRef<string>(generateIdempotencyKey());

  const [values, setValues] = useState<QuoteFormValues>({
    name: "",
    email: "",
    mobile: "",
    city: "",
    bill: "",
    website: "",
  });
  const [errors, setErrors] = useState<QuoteFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [statusIsError, setStatusIsError] = useState(false);
  const [lastSubmittedSignature, setLastSubmittedSignature] = useState<string | null>(
    null,
  );

  useImperativeHandle(
    ref,
    () => ({
      prefillBill(billValue: string) {
        setValues((prev) => ({ ...prev, bill: billValue }));
        setErrors((prev) => {
          if (!prev.bill) return prev;
          const next = { ...prev };
          delete next.bill;
          return next;
        });
        setStatusMessage("");
        setStatusIsError(false);
        setLastSubmittedSignature(null);
        idempotencyKeyRef.current = generateIdempotencyKey();
      },
      resetStatus() {
        setStatusMessage("");
        setStatusIsError(false);
        setLastSubmittedSignature(null);
      },
    }),
    [],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const prevHtmlOverflow = document.documentElement.style.overflow;
      const prevBodyOverflow = document.body.style.overflow;
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";

      const frame = requestAnimationFrame(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      });

      return () => {
        cancelAnimationFrame(frame);
        document.documentElement.style.overflow = prevHtmlOverflow;
        document.body.style.overflow = prevBodyOverflow;
        if (dialog.open) {
          dialog.close();
        }
      };
    }

    if (dialog.open) {
      dialog.close();
    }
    return undefined;
  }, [isOpen]);

  const handleFieldChange = (field: keyof QuoteFormValues, nextValue: string) => {
    const nextValues = { ...values, [field]: nextValue };
    setValues(nextValues);
    setStatusMessage("");
    setStatusIsError(false);
    setLastSubmittedSignature(null);
    idempotencyKeyRef.current = generateIdempotencyKey();

    if (field !== "website" && errors[field]) {
      const validation = validateQuoteForm(nextValues);
      setErrors((prev) => ({
        ...prev,
        [field]: validation.errors[field],
      }));
    }
  };

  const focusField = (field: QuoteFormField) => {
    const map: Record<QuoteFormField, HTMLInputElement | null> = {
      name: nameInputRef.current,
      email: emailInputRef.current,
      mobile: mobileInputRef.current,
      city: cityInputRef.current,
      bill: billInputRef.current,
    };
    map[field]?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current || isSubmitting) {
      return;
    }

    const validation = validateQuoteForm(values);
    setValues(validation.normalized);

    if (validation.honeypotTriggered) {
      setErrors({});
      setStatusMessage("");
      setStatusIsError(false);
      return;
    }

    if (!validation.isValid) {
      setErrors(validation.errors);
      setStatusMessage("");
      setStatusIsError(false);
      const firstInvalid = QUOTE_FIELD_ORDER.find((f) => validation.errors[f]);
      if (firstInvalid) {
        focusField(firstInvalid);
      }
      return;
    }

    setErrors({});
    const signature = createSubmissionSignature({
      name: validation.normalized.name,
      email: validation.normalized.email,
      mobile: validation.normalized.mobile,
      city: validation.normalized.city,
      bill: validation.normalized.bill,
    });

    if (lastSubmittedSignature === signature) {
      setStatusMessage(DUPLICATE_STATUS);
      setStatusIsError(false);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setStatusMessage("");
    setStatusIsError(false);

    const consumedSnapshot = resolveFormAttribution();

    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: validation.normalized.name,
          email: validation.normalized.email,
          mobile: validation.normalized.mobile,
          city: validation.normalized.city,
          bill: validation.normalized.bill,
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
          const mapped = mapServerQuoteErrors(payload.errors);
          if (Object.keys(mapped).length > 0) {
            setErrors(mapped);
            const firstInvalid = QUOTE_FIELD_ORDER.find((f) => mapped[f]);
            if (firstInvalid) {
              focusField(firstInvalid);
            }
          }
        }
        setStatusMessage(
          payload?.message ||
            "Unable to submit your quote request right now. Please try again.",
        );
        setStatusIsError(true);
        return;
      }

      if (!payload.data?.ignored) {
        clearConsumedAttribution(consumedSnapshot);
      }

      setLastSubmittedSignature(signature);
      setStatusMessage(SUCCESS_STATUS);
      setStatusIsError(false);
    } catch {
      setStatusMessage(
        "Network error while submitting your quote request. Please try again.",
      );
      setStatusIsError(true);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);

    if (focusables.length === 0) {
      return;
    }

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey) {
      if (document.activeElement === first || document.activeElement === dialog) {
        event.preventDefault();
        last.focus();
      }
    } else if (document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog || event.target !== dialog) {
      return;
    }
    if (event.clientX === 0 && event.clientY === 0) {
      return;
    }
    const rect = dialog.getBoundingClientRect();
    if (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    ) {
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      id="quote-popup"
      aria-labelledby="popup-title"
      aria-modal="true"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onKeyDown={handleDialogKeyDown}
      onClick={handleBackdropClick}
    >
      <button
        type="button"
        className="dismiss"
        aria-label="Close quote form"
        onClick={onClose}
      >
        ×
      </button>
      <p className="caption">FREE SOLAR QUOTE</p>
      <h2 id="popup-title">Get a quote for your roof.</h2>
      <form noValidate onSubmit={handleSubmit}>
        <div className="sp-honeypot" aria-hidden="true">
          <label htmlFor="quote-website">Website</label>
          <input
            id="quote-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={values.website ?? ""}
            onChange={(e) => handleFieldChange("website", e.target.value)}
          />
        </div>

        <label htmlFor="quote-name">Full name</label>
        <input
          ref={nameInputRef}
          id="quote-name"
          name="name"
          type="text"
          placeholder="Your full name"
          autoComplete="name"
          maxLength={FIELD_LIMITS.nameMax}
          required
          value={values.name}
          onChange={(e) => handleFieldChange("name", e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby="err-name"
        />
        <small id="err-name" aria-live="polite">
          {errors.name ?? ""}
        </small>

        <label htmlFor="quote-email">Email address</label>
        <input
          ref={emailInputRef}
          id="quote-email"
          name="email"
          type="email"
          placeholder="name@example.com"
          autoComplete="email"
          maxLength={FIELD_LIMITS.emailMax}
          required
          value={values.email}
          onChange={(e) => handleFieldChange("email", e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby="err-email"
        />
        <small id="err-email" aria-live="polite">
          {errors.email ?? ""}
        </small>

        <label htmlFor="quote-mobile">Mobile number</label>
        <input
          ref={mobileInputRef}
          id="quote-mobile"
          name="mobile"
          type="tel"
          placeholder="10-digit mobile number"
          autoComplete="tel"
          maxLength={FIELD_LIMITS.phoneMax}
          required
          value={values.mobile}
          onChange={(e) => handleFieldChange("mobile", e.target.value)}
          aria-invalid={Boolean(errors.mobile)}
          aria-describedby="err-mobile"
        />
        <small id="err-mobile" aria-live="polite">
          {errors.mobile ?? ""}
        </small>

        <label htmlFor="quote-city">City</label>
        <input
          ref={cityInputRef}
          id="quote-city"
          name="city"
          type="text"
          placeholder="Your city"
          autoComplete="address-level2"
          maxLength={FIELD_LIMITS.cityMax}
          required
          value={values.city}
          onChange={(e) => handleFieldChange("city", e.target.value)}
          aria-invalid={Boolean(errors.city)}
          aria-describedby="err-city"
        />
        <small id="err-city" aria-live="polite">
          {errors.city ?? ""}
        </small>

        <label htmlFor="quote-bill">Monthly electricity bill (₹)</label>
        <input
          ref={billInputRef}
          id="quote-bill"
          name="bill"
          type="number"
          placeholder="e.g. 3200"
          autoComplete="off"
          min="0"
          step="0.01"
          inputMode="decimal"
          required
          value={values.bill}
          onChange={(e) => handleFieldChange("bill", e.target.value)}
          aria-invalid={Boolean(errors.bill)}
          aria-describedby="err-bill"
        />
        <small id="err-bill" aria-live="polite">
          {errors.bill ?? ""}
        </small>

        <button
          className="confirm disabled:opacity-60 disabled:cursor-not-allowed"
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
        >
          {isSubmitting ? "Submitting..." : "Request my free quote"}
        </button>
        <p
          role="status"
          style={statusIsError ? { color: "#97311c" } : undefined}
        >
          {statusMessage}
        </p>
      </form>
    </dialog>
  );
});
