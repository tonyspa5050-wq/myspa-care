import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, MessageCircle, Network, UserPlus, CalendarCheck } from "lucide-react";
import { PartnershipFeeNote, PartnershipTerms } from "@/components/partnership-terms";
import { PartnerFooter, SiteHeader } from "@/components/site-header";
import { ZellePayQr } from "@/components/zelle-pay-qr";
import {
  BUSINESS_TYPES,
  HIRE_ROLES,
  PARTNER_BENEFITS,
  PARTNER_BRAND,
  PARTNER_CHECKBOX_INFO,
  PARTNER_CHECKBOX_NO_GUARANTEE,
  PARTNER_CHECKBOX_TERMS,
  PARTNER_CHECKBOX_WORKMANSHIP,
  PARTNER_SUCCESS_MESSAGE,
  PARTNERSHIP_FEE_LABEL,
  PARTNERSHIP_NO_CHARGE,
  PARTNERSHIP_ZELLE_PAYMENT,
  type BusinessType,
  type HireIntent,
  type HireRoleId,
} from "@/data/partnership";
import { BOOKING_STILL_SENDING_MS } from "@/lib/booking-request";
import {
  hasPartnerErrors,
  PartnerNetworkError,
  submitPartnerRequest,
  validatePartner,
  type PartnerErrors,
  type PartnerFields,
} from "@/lib/partner-request";

export const Route = createFileRoute("/partners/")({
  component: PartnersPage,
  head: () => ({
    meta: [
      { title: `Become a Partner · ${PARTNER_BRAND}` },
      {
        name: "description",
        content:
          "Salons, spas, med spas, and wellness centers can apply to the mySpa.care partner program for local client referrals, marketing, networking, and hiring help.",
      },
    ],
  }),
});

const EMPTY_FIELDS: PartnerFields = {
  businessName: "",
  businessType: "",
  ownerName: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  state: "",
  zip: "",
  yearsInBusiness: "",
  employeeCount: "",
  locationCount: "1",
  hireIntent: "",
  hireRoles: [],
  notes: "",
  confirmInfo: false,
  acceptTerms: false,
  acceptWorkmanship: false,
  acceptNoGuarantee: false,
  honey: "",
};

function PartnersPage() {
  const [fields, setFields] = useState<PartnerFields>(EMPTY_FIELDS);
  const [errors, setErrors] = useState<PartnerErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [stillSending, setStillSending] = useState(false);
  const sending = status === "sending";

  useEffect(() => {
    if (!sending) {
      setStillSending(false);
      return;
    }
    const timer = window.setTimeout(() => setStillSending(true), BOOKING_STILL_SENDING_MS);
    return () => window.clearTimeout(timer);
  }, [sending]);

  function update<K extends keyof PartnerFields>(key: K, value: PartnerFields[K]) {
    setFields((current) => ({ ...current, [key]: value }));
    if (status === "error") setStatus("idle");
  }

  function clearError(field: keyof PartnerErrors) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function toggleRole(role: HireRoleId) {
    setFields((current) => ({
      ...current,
      hireRoles: current.hireRoles.includes(role)
        ? current.hireRoles.filter((item) => item !== role)
        : [...current.hireRoles, role],
    }));
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const nextErrors = validatePartner(fields);
    setErrors(nextErrors);
    if (hasPartnerErrors(nextErrors)) {
      setStatus("idle");
      return;
    }

    setStatus("sending");
    try {
      await submitPartnerRequest(fields);
      setFields(EMPTY_FIELDS);
      setStatus("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      if (error instanceof PartnerNetworkError) {
        setStatus("error");
        return;
      }
      if (
        error instanceof Error &&
        (error.message === "Please complete the partner form before sending." ||
          error.message === "Could not send the partner application.")
      ) {
        setStatus(error.message === "Could not send the partner application." ? "error" : "idle");
        return;
      }
      setFields(EMPTY_FIELDS);
      setStatus("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div className="min-h-dvh text-ink">
      <SiteHeader variant="page" />
      <main className="mx-auto max-w-3xl px-4 pt-[calc(var(--site-header-h)+1.5rem)] pb-16 sm:px-6">
        <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Business owners</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Become a Partner</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {PARTNER_BRAND} partners with salons, spas, med spas, and wellness centers. Partners can
          receive local client referrals, marketing and networking support, and later access to
          licensed beauty and wellness professionals. {PARTNERSHIP_FEE_LABEL} {PARTNERSHIP_NO_CHARGE}
        </p>
        <PartnershipFeeNote />
        <p className="mt-3 text-sm leading-relaxed font-medium text-ink">{PARTNERSHIP_ZELLE_PAYMENT}</p>
        <ZellePayQr />

        <PartnerBenefits />

        {status === "success" ? (
          <section className="mt-8 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
            <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Application</p>
            <h2 className="mt-2 font-display text-3xl font-medium">Application received</h2>
            <p className="mt-4 rounded-xl bg-bg p-5 text-sm leading-relaxed font-medium text-ink">
              {PARTNER_SUCCESS_MESSAGE}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {PARTNERSHIP_FEE_LABEL} {PARTNERSHIP_NO_CHARGE}
            </p>
            <p className="mt-3 text-sm leading-relaxed font-medium text-ink">{PARTNERSHIP_ZELLE_PAYMENT}</p>
            <ZellePayQr />
            <PartnershipFeeNote />
          </section>
        ) : (
          <section className="mt-8 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7">
            <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Sign-up</p>
            <h2 className="mt-2 font-display text-3xl font-medium">Partner application</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Tell us about your business. Required fields are marked. Your application is sent privately
              to {PARTNER_BRAND} and is not posted on this site.
            </p>

            <form className="relative mt-5" onSubmit={onSubmit} noValidate>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="Business name"
                  required
                  value={fields.businessName}
                  error={errors.businessName}
                  autoComplete="organization"
                  onChange={(value) => {
                    update("businessName", value);
                    clearError("businessName");
                  }}
                />
                <SelectField
                  label="Business type"
                  required
                  value={fields.businessType}
                  error={errors.businessType}
                  options={BUSINESS_TYPES}
                  onChange={(value) => {
                    update("businessType", value as "" | BusinessType);
                    clearError("businessType");
                  }}
                />
                <Field
                  label="Owner name"
                  required
                  value={fields.ownerName}
                  error={errors.ownerName}
                  autoComplete="name"
                  onChange={(value) => {
                    update("ownerName", value);
                    clearError("ownerName");
                  }}
                />
                <Field
                  label="Phone"
                  required
                  value={fields.phone}
                  error={errors.phone}
                  autoComplete="tel"
                  inputMode="tel"
                  onChange={(value) => {
                    update("phone", value);
                    clearError("phone");
                  }}
                />
                <Field
                  label="Email"
                  required
                  type="email"
                  value={fields.email}
                  error={errors.email}
                  autoComplete="email"
                  onChange={(value) => {
                    update("email", value);
                    clearError("email");
                  }}
                />
                <div className="sm:col-span-2">
                  <Field
                    label="Business address"
                    value={fields.address}
                    autoComplete="street-address"
                    onChange={(value) => update("address", value)}
                  />
                </div>
                <Field
                  label="City"
                  required
                  value={fields.city}
                  error={errors.city}
                  autoComplete="address-level2"
                  onChange={(value) => {
                    update("city", value);
                    clearError("city");
                  }}
                />
                <Field
                  label="State"
                  required
                  value={fields.state}
                  error={errors.state}
                  autoComplete="address-level1"
                  onChange={(value) => {
                    update("state", value);
                    clearError("state");
                  }}
                />
                <Field
                  label="ZIP"
                  value={fields.zip}
                  autoComplete="postal-code"
                  inputMode="numeric"
                  onChange={(value) => update("zip", value)}
                />
                <Field
                  label="Years in business"
                  value={fields.yearsInBusiness}
                  inputMode="numeric"
                  onChange={(value) => update("yearsInBusiness", value)}
                />
                <Field
                  label="Number of employees"
                  value={fields.employeeCount}
                  inputMode="numeric"
                  onChange={(value) => update("employeeCount", value)}
                />
                <Field
                  label="Number of locations"
                  required
                  type="number"
                  min={1}
                  value={fields.locationCount}
                  error={errors.locationCount}
                  inputMode="numeric"
                  onChange={(value) => {
                    update("locationCount", value);
                    clearError("locationCount");
                  }}
                />
              </div>

              <fieldset className="mt-5">
                <legend className="text-sm">Would you like to hire more people?</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(
                    [
                      ["yes", "Yes"],
                      ["no", "No"],
                      ["maybe", "Maybe"],
                    ] as const
                  ).map(([value, label]) => (
                    <label
                      key={value}
                      className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm ${
                        fields.hireIntent === value
                          ? "border-wine bg-wine text-on-wine"
                          : "border-line bg-bg"
                      }`}
                    >
                      <input
                        type="radio"
                        name="hireIntent"
                        value={value}
                        checked={fields.hireIntent === value}
                        onChange={() => update("hireIntent", value as HireIntent)}
                        className="sr-only"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <fieldset className="mt-5">
                <legend className="text-sm">Which roles would you like to hire?</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {HIRE_ROLES.map((role) => (
                    <label key={role.id} className="flex min-h-11 items-center gap-3 text-sm">
                      <input
                        type="checkbox"
                        checked={fields.hireRoles.includes(role.id)}
                        onChange={() => toggleRole(role.id)}
                        className="size-5 shrink-0 accent-wine"
                      />
                      {role.label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <label className="mt-5 block text-sm">
                Notes <span className="text-muted">(optional)</span>
                <textarea
                  value={fields.notes}
                  onChange={(event) => update("notes", event.target.value)}
                  rows={3}
                  className="mt-1 w-full resize-y rounded-xl border border-line bg-bg px-3 py-3 outline-none focus:border-wine"
                />
              </label>

              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                <label>
                  Leave this blank
                  <input
                    type="text"
                    name="_honey"
                    value={fields.honey ?? ""}
                    onChange={(event) => update("honey", event.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </label>
              </div>

              <div className="mt-5">
                <PartnershipTerms variant="summary" />
                <p className="mt-3 text-sm">
                  <Link to="/partners/terms" className="text-wine underline-offset-4 hover:underline">
                    Read the full Partnership Terms & Policy
                  </Link>
                </p>
              </div>

              <Agreement
                checked={fields.confirmInfo}
                error={errors.confirmInfo}
                errorId="partner-info-error"
                onChange={(checked) => {
                  update("confirmInfo", checked);
                  clearError("confirmInfo");
                }}
              >
                {PARTNER_CHECKBOX_INFO}
              </Agreement>
              <Agreement
                checked={fields.acceptTerms}
                error={errors.acceptTerms}
                errorId="partner-terms-error"
                onChange={(checked) => {
                  update("acceptTerms", checked);
                  clearError("acceptTerms");
                }}
              >
                {PARTNER_CHECKBOX_TERMS}{" "}
                <Link to="/partners/terms" className="text-wine underline-offset-4 hover:underline">
                  Read the terms
                </Link>
              </Agreement>
              <Agreement
                checked={fields.acceptWorkmanship}
                error={errors.acceptWorkmanship}
                errorId="partner-workmanship-error"
                onChange={(checked) => {
                  update("acceptWorkmanship", checked);
                  clearError("acceptWorkmanship");
                }}
              >
                {PARTNER_CHECKBOX_WORKMANSHIP}
              </Agreement>
              <Agreement
                checked={fields.acceptNoGuarantee}
                error={errors.acceptNoGuarantee}
                errorId="partner-no-guarantee-error"
                onChange={(checked) => {
                  update("acceptNoGuarantee", checked);
                  clearError("acceptNoGuarantee");
                }}
              >
                {PARTNER_CHECKBOX_NO_GUARANTEE}
              </Agreement>

              {sending ? (
                <p className="mt-4 rounded-xl bg-bg px-4 py-3 text-sm leading-relaxed text-ink" role="status">
                  {stillSending ? "Still sending, please wait" : "Sending your application…"}
                </p>
              ) : null}

              {status === "error" ? (
                <p
                  className="mt-4 rounded-xl bg-wine-soft px-4 py-3 text-sm leading-relaxed text-ink"
                  role="alert"
                >
                  We could not send your application because this device appears to be offline.
                  Please reconnect and try again.
                </p>
              ) : null}

              <button
                type="submit"
                disabled={sending}
                className="mt-4 min-h-12 rounded-full bg-wine px-5 font-medium text-on-wine disabled:opacity-40"
              >
                {sending ? (stillSending ? "Still sending, please wait" : "Sending…") : "Send application"}
              </button>
            </form>
          </section>
        )}

        <PartnerFooter extraTopClass="mt-10" />
      </main>
    </div>
  );
}

const BENEFIT_ICONS = [Network, CalendarCheck, CalendarDays, MessageCircle, UserPlus];

function PartnerBenefits() {
  return (
    <section className="mt-6 rounded-[1.5rem] bg-paper p-5 ring-1 ring-line sm:p-7" aria-labelledby="partner-benefits-heading">
      <p className="text-xs font-medium tracking-[0.18em] text-wine uppercase">Partner tools</p>
      <h2 id="partner-benefits-heading" className="mt-2 font-display text-3xl font-medium">
        What partners get
      </h2>
      <ul className="mt-4 grid gap-3">
        {PARTNER_BENEFITS.map((benefit, index) => {
          const Icon = BENEFIT_ICONS[index] ?? Network;
          return (
            <li key={benefit} className="flex items-start gap-3 rounded-xl bg-bg px-4 py-3 text-sm leading-relaxed">
              <Icon className="mt-0.5 size-5 shrink-0 text-wine" aria-hidden />
              <span>{benefit}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function SelectField({
  label,
  value,
  onChange,
  error,
  required,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  options: readonly string[];
}) {
  const errorId = error ? `partner-${label.toLowerCase().replace(/\s+/g, "-")}-error` : undefined;
  return (
    <label className="block text-sm">
      {label}
      {required ? <span className="text-wine"> *</span> : null}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`mt-1 w-full rounded-xl border bg-bg px-3 py-3 outline-none focus:border-wine ${
          error ? "border-wine" : "border-line"
        }`}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        required={required}
      >
        <option value="">Select a business type</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      {error ? (
        <span id={errorId} className="mt-1 block text-sm text-wine">
          {error}
        </span>
      ) : null}
    </label>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  required,
  type = "text",
  autoComplete,
  inputMode,
  min,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  type?: string;
  autoComplete?: string;
  inputMode?: "tel" | "numeric" | "email";
  min?: number;
}) {
  const errorId = error ? `partner-${label.toLowerCase().replace(/\s+/g, "-")}-error` : undefined;
  return (
    <label className="block text-sm">
      {label}
      {required ? <span className="text-wine"> *</span> : null}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`mt-1 w-full rounded-xl border bg-bg px-3 py-3 outline-none focus:border-wine ${
          error ? "border-wine" : "border-line"
        }`}
        autoComplete={autoComplete}
        inputMode={inputMode}
        min={min}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        required={required}
      />
      {error ? (
        <span id={errorId} className="mt-1 block text-sm text-wine">
          {error}
        </span>
      ) : null}
    </label>
  );
}

function Agreement({
  checked,
  error,
  errorId,
  onChange,
  children,
}: {
  checked: boolean;
  error?: string;
  errorId: string;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <div className="mt-4">
      <label className="flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="mt-1 size-5 shrink-0 accent-wine"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
        />
        <span>{children}</span>
      </label>
      {error ? (
        <p id={errorId} className="mt-2 text-sm text-wine">
          {error}
        </p>
      ) : null}
    </div>
  );
}
