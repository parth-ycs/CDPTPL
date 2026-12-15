"use client";

import { useRef, useState, type FormEvent } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Container from "@/components/container";
import { contactPageData } from "@/data/contact";

const { form } = contactPageData;
const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

const fieldClass =
  "w-full rounded-lg border border-[#102c59]/20 bg-white px-3.5 py-2.5 text-sm text-[#102c59] placeholder:text-[#102c59]/40 outline-none transition focus:border-[#102c59] focus:ring-2 focus:ring-[#102c59]/15";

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

function Field({
  label,
  required = false,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1 text-xs font-medium ${className}`}>
      <span>
        {label} {required && <span className="text-brand-red">*</span>}
      </span>
      {children}
    </label>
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
  const [token, setToken] = useState<string | null>(null);
  const [technologies, setTechnologies] = useState<string[]>([]);
  const [products, setProducts] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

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
    setError("");
    if (step === 1 && target > 1 && formRef.current) {
      if (!formRef.current.reportValidity()) return;
    }
    setStep(target);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formEl = e.currentTarget;

    if (!formEl.reportValidity()) {
      setStep(1);
      return;
    }

    if (siteKey && !token) {
      setError("Please confirm you are not a robot.");
      return;
    }

    setError("");
    setStatus("sending");

    const data = Object.fromEntries(new FormData(formEl).entries());

    try {
      const res = await fetch(form.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          technologies,
          products,
          recaptchaToken: token,
        }),
      });
      if (!res.ok) throw new Error("Request failed");

      setStatus("success");
      formEl.reset();
      setTechnologies([]);
      setProducts([]);
      setStep(1);
      recaptchaRef.current?.reset();
      setToken(null);
    } catch {
      setStatus("error");
      setError("We could not send your enquiry. Please try again.");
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
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#102c59]/10 bg-white p-5 shadow-[0_8px_30px_rgba(16,44,89,0.08)] md:p-6"
          >
            {/* 3-Step Tab Bar */}
            <div
              role="tablist"
              aria-label="Enquiry steps"
              className="mb-6 grid grid-cols-3 gap-2"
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
                    className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                      isActive
                        ? "bg-brand-blue text-white shadow-xs"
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
              <div className="grid gap-x-4 gap-y-3.5 md:grid-cols-2">
                <Field label="Name" required>
                  <input
                    name="name"
                    required
                    placeholder="Full name"
                    className={fieldClass}
                  />
                </Field>

                <Field label="Designation">
                  <input
                    name="designation"
                    placeholder="Designation"
                    className={fieldClass}
                  />
                </Field>

                <Field label="Contact No." required>
                  <div className="flex w-full gap-2">
                    <select
                      name="countryCode"
                      defaultValue="+91"
                      aria-label="Country code"
                      className={`${fieldClass} !w-[7rem] shrink-0 px-2`}
                    >
                      {form.countryCodes.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>

                    <input
                      name="mobile"
                      type="tel"
                      inputMode="numeric"
                      required
                      pattern="[0-9 ]{6,15}"
                      placeholder="Contact number"
                      aria-label="Contact number"
                      className={`${fieldClass} !w-0 min-w-0 flex-1`}
                    />
                  </div>
                </Field>

                <Field label="Email Address" required>
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="you@company.com"
                    className={fieldClass}
                  />
                </Field>

                <Field label="Company Name" required>
                  <input
                    name="company"
                    required
                    placeholder="Company name"
                    className={fieldClass}
                  />
                </Field>

                <Field label="Company Address">
                  <input
                    name="companyAddress"
                    placeholder="Company address"
                    className={fieldClass}
                  />
                </Field>
              </div>

              <div className="mt-6 flex justify-end">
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

              {/* Process Technologies */}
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

              {/* Membrane Technologies */}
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

              {/* Green Technology */}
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

              {/* Process Equipment */}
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

              {/* Mass Transfer */}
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

              {/* Notes / Comments */}
              <div className="space-y-2">
                <SectionDivider title="Notes / Comments" />
                <textarea
                  name="message"
                  rows={3}
                  data-lenis-prevent
                  placeholder="Write Notes / Comments"
                  className={`${fieldClass} resize-y`}
                />
              </div>

              {/* Back + Captcha + Submit */}
              <div className="flex flex-col gap-4 border-t border-[#102c59]/10 pt-4 md:flex-row md:items-center md:justify-between">
                <div className="max-w-full overflow-x-auto">
                  {siteKey ? (
                    <ReCAPTCHA
                      ref={recaptchaRef}
                      sitekey={siteKey}
                      onChange={setToken}
                      onExpired={() => setToken(null)}
                    />
                  ) : (
                    <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      reCAPTCHA not configured. Set
                      NEXT_PUBLIC_RECAPTCHA_SITE_KEY and restart.
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-3">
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
              {error && <p className="text-red-600">{error}</p>}
              {status === "success" && (
                <p className="text-green-700">{form.successMessage}</p>
              )}
            </div>
          </form>
        </div>
      </section>
    </Container>
  );
}