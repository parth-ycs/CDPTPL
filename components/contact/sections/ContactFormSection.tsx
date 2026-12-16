"use client";

import { useRef, useState, type FormEvent } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Container from "@/components/container";
import { contactPageData } from "@/data/contact";

const { form } = contactPageData;
const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
const MAX_MESSAGE_LENGTH = 2000;

const PROCESS_TECHNOLOGIES = [
  "Distillation",
  "Heat Transfer",
  "Evaporation",
  "Reaction & Mixing",
  "Liq-Liq Extraction",
  "Chemical Process",
  "Oil & Gas",
  "Environmental",
  "Micro Reactor",
];

const MEMBRANE_TECHNOLOGIES = [
  "ZLD Membrane Distillation",
  "Membrane Prevaporation",
  "Ultrafiltration",
  "Gas Separation Membranes",
  "Oxygen Concentration",
  "Membrane Decanter",
];

const GREEN_TECHNOLOGY_SUBGROUPS = [
  {
    title: "Green Hydrogen Process",
    items: [
      "Ethanol to Ethyle Acetate",
      "Ethanol to Acetic Acid",
      "Methanol to Formic Acid",
      "Ammonia Cracking to Green Hydrogen",
      "Glycerol to Polylactic Acid",
    ],
  },
  {
    title: "Carbon Capture",
    items: ["Waste CO2 to Nano Urea", "CO2 to Methanol"],
  },
  {
    title: "Green Chemistry",
    items: ["Ethyl Acetate", "Acetic Acid", "Formic Acid and Sodium Formate"],
  },
  {
    title: "Green Energy",
    items: ["Direct Methanol Fuel Cell without CO2 Emissions"],
  },
  {
    title: "Sustainable Aviation Fuel",
    items: ["Ethanol to Bio Aviation Fuel + Green Hydrogen"],
  },
  {
    title: "Green Plastic",
    items: [
      "Biomass to Green Plastic (PEF)",
      "Glycerol to Polylactic Acid (PLA) + Green Hydrogen",
    ],
  },
];

const PROCESS_EQUIPMENT = [
  "Distilation Column",
  "HiTurb Heat Exchanger",
  "Condenser",
  "Reboiler",
  "Agitator",
  "Reactor",
  "Pressure Vessels",
  "Smart Mixer",
  "Evaporator/MEE",
  "MVRE",
  "ATFE/ATFD",
  "Stripper Column",
  "Scrubbers",
  "Skids",
  "Storage Tanks",
  "Pilot/Lab Trials",
  "Wet Scrubber",
  "Kettle",
  "Venturi Scrubber",
  "Basic & Detail Engineering",
  "Bluefil Demister Pad",
  "Wiped Film Evaporator/SPDU",
];

const MASS_TRANSFER = [
  "Structured Packing",
  "Random Packing",
  "Trays",
  "Liquid Distributor",
  "Liquid Collector",
  "Packing Support",
  "Demister Pads",
  "Static Mixer",
  "Column Internals",
  "Vane Pack",
  "Separator Internals",
  "Valve Tray",
];

type Step = 1 | 2 | 3;
type Status = "idle" | "sending" | "success" | "error";

interface FormValues {
  name: string;
  designation: string;
  countryCode: string;
  mobile: string;
  email: string;
  company: string;
  companyAddress: string;
  message: string;
}

type FieldErrors = Partial<Record<keyof FormValues, string>>;

const INITIAL_VALUES: FormValues = {
  name: "",
  designation: "",
  countryCode: "+91",
  mobile: "",
  email: "",
  company: "",
  companyAddress: "",
  message: "",
};

// Unicode letters + spaces, dots, hyphens, apostrophes (no digits or symbols)
const NAME_REGEX = /^[\p{L}\s.'-]+$/u;

// Global domain support (.com, .in, .co.uk, .in.co, .com.au, .engineering, etc.)
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

function validateField(
  field: keyof FormValues,
  value: string,
): string | undefined {
  const trimmed = value.trim();

  switch (field) {
    case "name": {
      if (!trimmed) return "Full name is required";
      if (!NAME_REGEX.test(trimmed) || !/\p{L}/u.test(trimmed))
        return "Name can contain letters only";
      if (trimmed.length < 2) return "Name must be at least 2 characters";
      return undefined;
    }

    case "designation": {
      if (!trimmed) return undefined;
      if (!/^[\p{L}\s.,&/()-]+$/u.test(trimmed))
        return "Designation can contain letters only";
      if (trimmed.length < 2)
        return "Designation must be at least 2 characters";
      return undefined;
    }

    case "mobile": {
      const compact = trimmed.replace(/\s+/g, "");
      if (!compact) return "Phone number is required";
      if (!/^\+?\d+$/.test(compact))
        return "Use digits only, with an optional + for the country code";
      const digitCount = compact.replace(/\D/g, "").length;
      if (digitCount < 7 || digitCount > 15)
        return "Enter a valid phone number (7 to 15 digits)";
      return undefined;
    }

    case "email": {
      if (!trimmed) return "Work email is required";
      if (trimmed.length > 254 || !EMAIL_REGEX.test(trimmed))
        return "Enter a valid email, like name@company.in.co";
      return undefined;
    }

    case "company": {
      if (!trimmed) return "Company name is required";
      if (trimmed.length < 2)
        return "Company name must be at least 2 characters";
      return undefined;
    }

    case "companyAddress": {
      if (!trimmed) return undefined;
      if (trimmed.length < 4)
        return "Please enter a complete company address";
      return undefined;
    }

    case "message": {
      if (value.length > MAX_MESSAGE_LENGTH)
        return `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters`;
      return undefined;
    }

    default:
      return undefined;
  }
}

function validateStep1(values: FormValues): FieldErrors {
  const fields: (keyof FormValues)[] = [
    "name",
    "designation",
    "mobile",
    "email",
    "company",
    "companyAddress",
  ];
  const errors: FieldErrors = {};
  for (const field of fields) {
    const err = validateField(field, values[field]);
    if (err) errors[field] = err;
  }
  return errors;
}

function FloatingInput({
  id,
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  required = false,
  type = "text",
  inputMode,
  autoComplete,
  placeholder,
}: {
  id: string;
  name: keyof FormValues;
  label: string;
  value: string;
  onChange: (val: string) => void;
  onBlur: () => void;
  error?: string;
  required?: boolean;
  type?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col">
      <div className="relative">
        <input
          id={id}
          name={name}
          type={type}
          inputMode={inputMode}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          placeholder={placeholder ?? " "}
          className={`peer h-14 w-full rounded-xl border bg-[#f8fafc]/60 px-3.5 pt-5 pb-1.5 text-[15px] font-medium text-[#102c59] placeholder-transparent outline-none transition-all focus:bg-white focus:ring-[3px] ${
            error
              ? "border-[#e11d48] focus:border-[#e11d48] focus:ring-[#e11d48]/15"
              : "border-[#102c59]/20 hover:border-[#102c59]/40 focus:border-brand-blue focus:ring-brand-blue/15"
          }`}
        />
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3.5 top-2 text-[11px] font-semibold tracking-wide transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-semibold ${
            error
              ? "text-[#e11d48]"
              : "text-[#102c59]/60 peer-focus:text-brand-blue"
          }`}
        >
          {label} {required && <span className="text-[#e11d48]">*</span>}
        </label>
      </div>
      {error && (
        <p
          role="alert"
          className="mt-1.5 text-xs font-medium text-[#e11d48]"
        >
          {error}
        </p>
      )}
    </div>
  );
}

function SectionDivider({ title }: { title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="h-px flex-1 bg-[#102c59]/15" />
      <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#102c59]">
        {title}
      </span>
      <span className="h-px flex-1 bg-[#102c59]/15" />
    </div>
  );
}

function SelectablePill({
  label,
  selected,
  onToggle,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={`flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-center text-xs font-medium leading-snug transition ${
        selected
          ? "border-brand-blue bg-brand-blue text-white shadow-xs"
          : "border-[#102c59]/20 bg-white text-[#102c59] hover:border-brand-blue/60 hover:bg-brand-blue/5"
      }`}
    >
      {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
      <span>{label}</span>
    </button>
  );
}

export default function ContactFormSection() {
  const formRef = useRef<HTMLFormElement>(null);
  const recaptchaRef = useRef<ReCAPTCHA>(null);

  const [step, setStep] = useState<Step>(1);
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof FormValues, boolean>>
  >({});

  const [token, setToken] = useState<string | null>(null);
  const [captchaError, setCaptchaError] = useState("");
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [products, setProducts] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState("");

  function handleFieldChange(field: keyof FormValues, rawValue: string) {
    setValues((prev) => ({ ...prev, [field]: rawValue }));

    const err = validateField(field, rawValue);

    setFieldErrors((prev) => {
      // If the input is now valid, immediately clear any existing error
      if (!err) {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      }

      // If backspaced to empty before ever blurring, clear instead of showing "required"
      if (!rawValue.trim() && !touched[field]) {
        if (!prev[field]) return prev;
        const next = { ...prev };
        delete next[field];
        return next;
      }

      // Show character/format errors right away while typing; show length/email errors once blurred or already errored
      const isFormatError =
        err.includes("letters only") ||
        err.includes("digits only") ||
        err.includes("cannot exceed");

      if (touched[field] || prev[field] || isFormatError) {
        return { ...prev, [field]: err };
      }

      return prev;
    });
  }

  function handleFieldBlur(field: keyof FormValues) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const err = validateField(field, values[field]);
    setFieldErrors((prev) => {
      if (!err) {
        const next = { ...prev };
        delete next[field];
        return next;
      }
      return { ...prev, [field]: err };
    });
  }

  function focusFirstInvalidField(errors: FieldErrors) {
    const order: (keyof FormValues)[] = [
      "name",
      "email",
      "mobile",
      "company",
      "designation",
      "companyAddress",
    ];
    const firstKey = order.find((k) => Boolean(errors[k]));
    if (firstKey && formRef.current) {
      const el = formRef.current.querySelector<HTMLElement>(
        `[name="${firstKey}"]`,
      );
      el?.focus();
    }
  }

  function runStep1Validation(): boolean {
    const errors = validateStep1(values);
    setFieldErrors(errors);
    setTouched((prev) => ({
      ...prev,
      name: true,
      designation: true,
      mobile: true,
      email: true,
      company: true,
      companyAddress: true,
    }));

    if (Object.keys(errors).length > 0) {
      setStep(1);
      requestAnimationFrame(() => focusFirstInvalidField(errors));
      return false;
    }
    return true;
  }

  function toggleValue(
    list: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
  ) {
    setter(
      list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value],
    );
  }

  function goToStep(target: Step) {
    setSubmitError("");
    if (target > 1 && !runStep1Validation()) {
      return;
    }
    setStep(target);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!runStep1Validation()) {
      return;
    }

    const msgErr = validateField("message", values.message);
    if (msgErr) {
      setFieldErrors((prev) => ({ ...prev, message: msgErr }));
      return;
    }

    if (siteKey && !token) {
      setCaptchaError("Please confirm you're not a robot");
      return;
    }

    setCaptchaError("");
    setSubmitError("");
    setStatus("sending");

    const cleanMobile = values.mobile.trim().replace(/\s+/g, "");
    const payload = {
      name: values.name.trim(),
      designation: values.designation.trim(),
      countryCode: cleanMobile.startsWith("+") ? "" : values.countryCode,
      mobile: cleanMobile,
      email: values.email.trim().toLowerCase(),
      company: values.company.trim(),
      companyAddress: values.companyAddress.trim(),
      message: values.message.trim(),
      technologies,
      products,
      recaptchaToken: token,
    };

    try {
      const res = await fetch(form.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Request failed");

      setStatus("success");
      setValues(INITIAL_VALUES);
      setFieldErrors({});
      setTouched({});
      setTechnologies([]);
      setProducts([]);
      setStep(1);
      recaptchaRef.current?.reset();
      setToken(null);
    } catch {
      setStatus("error");
      setSubmitError("We could not send your enquiry. Please try again.");
    }
  }

  const tabs: { id: Step; label: string; count?: number }[] = [
    { id: 1, label: "1. Personal Details" },
    { id: 2, label: "2. Technologies", count: technologies.length },
    { id: 3, label: "3. Products", count: products.length },
  ];

  return (
    <Container>
      <section className="py-10 lg:py-16">
        <div className="grid gap-8 lg:grid-cols-[3fr_7fr] lg:gap-12">
          {/* Left: 30% */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="text-xs font-semibold tracking-[0.2em] text-brand-blue">
              {form.eyebrow}
            </p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">
              {form.before}{" "}
              <span className="text-brand-blue">{form.highlight}</span>
              {form.after}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-[#102c59]/75">
              {form.description}
            </p>

            <ul className="mt-6 space-y-2.5">
              {form.points.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-3 text-sm font-medium"
                >
                  <span
                    className="h-2 w-2 rounded-full bg-brand-blue"
                    aria-hidden
                  />
                  {point}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: 70% */}
          <form
            ref={formRef}
            noValidate
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#102c59]/10 bg-white p-5 shadow-[0_8px_30px_rgba(16,44,89,0.08)] md:p-7"
          >
            {/* 3-Step Tab Bar */}
            <div
              role="tablist"
              aria-label="Enquiry steps"
              className="mb-7 grid grid-cols-3 gap-2"
            >
              {tabs.map((tab) => {
                const isActive = step === tab.id;
                const isCompleted = step > tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => goToStep(tab.id)}
                    className={`flex items-center justify-center gap-1.5 rounded-full px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                      isActive
                        ? "bg-brand-blue text-white shadow-sm"
                        : isCompleted
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "border border-[#102c59]/15 bg-[#102c59]/[0.03] text-[#102c59]/75 hover:bg-[#102c59]/[0.07]"
                    }`}
                  >
                    <span className="truncate">{tab.label}</span>
                    {typeof tab.count === "number" && tab.count > 0 && (
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                          isActive || isCompleted
                            ? "bg-white/20 text-white"
                            : "bg-brand-blue/15 text-brand-blue"
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: Personal Details */}
            <div className={step === 1 ? "block" : "hidden"}>
              <div className="grid gap-x-4 gap-y-4 md:grid-cols-2">
                <FloatingInput
                  id="contact-name"
                  name="name"
                  label="Full name"
                  required
                  autoComplete="name"
                  value={values.name}
                  onChange={(val) => handleFieldChange("name", val)}
                  onBlur={() => handleFieldBlur("name")}
                  error={fieldErrors.name}
                />

                <FloatingInput
                  id="contact-email"
                  name="email"
                  type="email"
                  label="Work email"
                  required
                  autoComplete="email"
                  value={values.email}
                  onChange={(val) => handleFieldChange("email", val)}
                  onBlur={() => handleFieldBlur("email")}
                  error={fieldErrors.email}
                />

                {/* Unified Country Code + Floating Phone Input */}
                <div className="flex flex-col">
                  <div
                    className={`group flex h-14 w-full items-stretch overflow-hidden rounded-xl border bg-[#f8fafc]/60 transition-all focus-within:bg-white focus-within:ring-[3px] ${
                      fieldErrors.mobile
                        ? "border-[#e11d48] focus-within:border-[#e11d48] focus-within:ring-[#e11d48]/15"
                        : "border-[#102c59]/20 hover:border-[#102c59]/40 focus-within:border-brand-blue focus-within:ring-brand-blue/15"
                    }`}
                  >
                    <select
                      name="countryCode"
                      value={values.countryCode}
                      onChange={(e) =>
                        handleFieldChange("countryCode", e.target.value)
                      }
                      aria-label="Country code"
                      className="w-[5.75rem] shrink-0 cursor-pointer border-r border-[#102c59]/12 bg-transparent px-2.5 text-sm font-semibold text-[#102c59] outline-none"
                    >
                      {form.countryCodes.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>

                    <div className="relative flex-1">
                      <input
                        id="contact-mobile"
                        name="mobile"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel-national"
                        value={values.mobile}
                        onChange={(e) =>
                          handleFieldChange("mobile", e.target.value)
                        }
                        onBlur={() => handleFieldBlur("mobile")}
                        aria-invalid={Boolean(fieldErrors.mobile)}
                        placeholder=" "
                        className="peer h-full w-full bg-transparent px-3.5 pt-5 pb-1.5 text-[15px] font-medium text-[#102c59] placeholder-transparent outline-none"
                      />
                      <label
                        htmlFor="contact-mobile"
                        className={`pointer-events-none absolute left-3.5 top-2 text-[11px] font-semibold tracking-wide transition-all peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2 peer-focus:translate-y-0 peer-focus:text-[11px] peer-focus:font-semibold ${
                          fieldErrors.mobile
                            ? "text-[#e11d48]"
                            : "text-[#102c59]/60 peer-focus:text-brand-blue"
                        }`}
                      >
                        Phone <span className="text-[#e11d48]">*</span>
                      </label>
                    </div>
                  </div>
                  {fieldErrors.mobile && (
                    <p
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#e11d48]"
                    >
                      {fieldErrors.mobile}
                    </p>
                  )}
                </div>

                <FloatingInput
                  id="contact-company"
                  name="company"
                  label="Company"
                  required
                  autoComplete="organization"
                  value={values.company}
                  onChange={(val) => handleFieldChange("company", val)}
                  onBlur={() => handleFieldBlur("company")}
                  error={fieldErrors.company}
                />

                <FloatingInput
                  id="contact-designation"
                  name="designation"
                  label="Designation"
                  autoComplete="organization-title"
                  value={values.designation}
                  onChange={(val) => handleFieldChange("designation", val)}
                  onBlur={() => handleFieldBlur("designation")}
                  error={fieldErrors.designation}
                />

                <FloatingInput
                  id="contact-address"
                  name="companyAddress"
                  label="Company address"
                  autoComplete="street-address"
                  value={values.companyAddress}
                  onChange={(val) => handleFieldChange("companyAddress", val)}
                  onBlur={() => handleFieldBlur("companyAddress")}
                  error={fieldErrors.companyAddress}
                />
              </div>

              <div className="mt-7 flex justify-end">
                <button
                  type="button"
                  onClick={() => goToStep(2)}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-[#102c59]"
                >
                  Next: Technologies
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* TAB 2: Technologies */}
            <div className={step === 2 ? "space-y-6" : "hidden"}>
              <div className="flex items-center justify-between text-xs text-[#102c59]/75">
                <span>Please select the boxes to share enquiry (optional)</span>
                {technologies.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTechnologies([])}
                    className="font-semibold text-brand-blue hover:underline"
                  >
                    Clear all ({technologies.length})
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <SectionDivider title="Process Technologies" />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {PROCESS_TECHNOLOGIES.map((item) => (
                    <SelectablePill
                      key={item}
                      label={item}
                      selected={technologies.includes(item)}
                      onToggle={() =>
                        toggleValue(technologies, setTechnologies, item)
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <SectionDivider title="Membrane Technologies" />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {MEMBRANE_TECHNOLOGIES.map((item) => (
                    <SelectablePill
                      key={item}
                      label={item}
                      selected={technologies.includes(item)}
                      onToggle={() =>
                        toggleValue(technologies, setTechnologies, item)
                      }
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <SectionDivider title="Green Technology" />
                <div className="columns-1 gap-4 space-y-4 sm:columns-2 lg:columns-3">
                  {GREEN_TECHNOLOGY_SUBGROUPS.map((sub) => (
                    <div
                      key={sub.title}
                      className="break-inside-avoid space-y-1.5"
                    >
                      <p className="text-center text-xs font-semibold text-[#102c59]">
                        {sub.title}
                      </p>
                      <div className="flex flex-col gap-1.5">
                        {sub.items.map((item) => (
                          <SelectablePill
                            key={item}
                            label={item}
                            selected={technologies.includes(item)}
                            onToggle={() =>
                              toggleValue(technologies, setTechnologies, item)
                            }
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => goToStep(1)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#102c59]/20 px-5 py-2.5 text-sm font-semibold text-[#102c59] transition hover:bg-[#102c59]/5"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => goToStep(3)}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-7 py-2.5 text-sm font-semibold text-white transition hover:bg-[#102c59]"
                >
                  Next: Products
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* TAB 3: Products + Notes + Captcha + Submit */}
            <div className={step === 3 ? "space-y-6" : "hidden"}>
              <div className="flex items-center justify-between text-xs text-[#102c59]/75">
                <span>Please select the boxes to share enquiry (optional)</span>
                {products.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setProducts([])}
                    className="font-semibold text-brand-blue hover:underline"
                  >
                    Clear all ({products.length})
                  </button>
                )}
              </div>

              <div className="space-y-3">
                <SectionDivider title="Process Equipment" />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {PROCESS_EQUIPMENT.map((item) => (
                    <SelectablePill
                      key={item}
                      label={item}
                      selected={products.includes(item)}
                      onToggle={() => toggleValue(products, setProducts, item)}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <SectionDivider title="Mass Transfer" />
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
                  {MASS_TRANSFER.map((item) => (
                    <SelectablePill
                      key={item}
                      label={item}
                      selected={products.includes(item)}
                      onToggle={() => toggleValue(products, setProducts, item)}
                    />
                  ))}
                </div>
              </div>

              {/* Floating Textarea + Character Counter */}
              <div className="space-y-2">
                <SectionDivider title="Notes / Comments" />
                <div className="relative">
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    maxLength={MAX_MESSAGE_LENGTH}
                    data-lenis-prevent
                    value={values.message}
                    onChange={(e) =>
                      handleFieldChange("message", e.target.value)
                    }
                    onBlur={() => handleFieldBlur("message")}
                    aria-invalid={Boolean(fieldErrors.message)}
                    placeholder=" "
                    className={`peer w-full resize-y rounded-xl border bg-[#f8fafc]/60 px-3.5 pt-6 pb-2 text-[15px] font-medium text-[#102c59] placeholder-transparent outline-none transition-all focus:bg-white focus:ring-[3px] ${
                      fieldErrors.message
                        ? "border-[#e11d48] focus:border-[#e11d48] focus:ring-[#e11d48]/15"
                        : "border-[#102c59]/20 hover:border-[#102c59]/40 focus:border-brand-blue focus:ring-brand-blue/15"
                    }`}
                  />
                  <label
                    htmlFor="contact-message"
                    className={`pointer-events-none absolute left-3.5 top-2.5 text-[11px] font-semibold tracking-wide transition-all peer-placeholder-shown:top-4 peer-placeholder-shown:text-sm peer-placeholder-shown:font-medium peer-focus:top-2.5 peer-focus:text-[11px] peer-focus:font-semibold ${
                      fieldErrors.message
                        ? "text-[#e11d48]"
                        : "text-[#102c59]/60 peer-focus:text-brand-blue"
                    }`}
                  >
                    How can we help? (Notes / Comments)
                  </label>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#e11d48]">
                    {fieldErrors.message ?? ""}
                  </span>
                  <span className="font-medium text-[#102c59]/60">
                    {values.message.length} / {MAX_MESSAGE_LENGTH}
                  </span>
                </div>
              </div>

              {/* Back + Captcha + Submit */}
              <div className="flex flex-col gap-4 border-t border-[#102c59]/10 pt-4 md:flex-row md:items-start md:justify-between">
                <div className="max-w-full overflow-x-auto">
                  {siteKey ? (
                    <div>
                      <ReCAPTCHA
                        ref={recaptchaRef}
                        sitekey={siteKey}
                        onChange={(val) => {
                          setToken(val);
                          if (val) setCaptchaError("");
                        }}
                        onExpired={() => setToken(null)}
                      />
                      {captchaError && (
                        <p
                          role="alert"
                          className="mt-1.5 text-xs font-medium text-[#e11d48]"
                        >
                          {captchaError}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      reCAPTCHA not configured. Set
                      NEXT_PUBLIC_RECAPTCHA_SITE_KEY and restart.
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3 md:pt-2">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#102c59]/20 px-5 py-3 text-sm font-semibold text-[#102c59] transition hover:bg-[#102c59]/5"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </button>

                  <button
                    type="submit"
                    disabled={status === "sending"}
                    className="inline-flex items-center justify-center rounded-full bg-brand-blue px-8 py-3 text-sm font-semibold text-white transition hover:bg-[#102c59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102c59] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "sending" ? "Sending..." : form.submitLabel}
                  </button>
                </div>
              </div>
            </div>

            <div aria-live="polite" className="mt-3 text-sm empty:hidden">
              {submitError && (
                <p className="font-medium text-[#e11d48]">{submitError}</p>
              )}
              {status === "success" && (
                <p className="font-medium text-emerald-700">
                  {form.successMessage}
                </p>
              )}
            </div>
          </form>
        </div>
      </section>
    </Container>
  );
}