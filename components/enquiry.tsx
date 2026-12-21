import Container from "./container";
import Button from "@/components/ui/button";

export default function Enquiry() {
  return (
    <Container>
      <div className="relative overflow-hidden rounded-2xl bg-[#071a31] px-8 py-10 sm:px-12 sm:py-12 lg:px-16">
        
        {/* Background Image from /public */}
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: "url('/images/cta/CTA_bg.jpg')",
          }}
        />

        {/* Gradient Overlay for Text Readability */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#071a31]/95 via-[#071a31]/80 to-[#071a31]/40" />

        {/* Subtle Architectural Grid Accent */}
        <div
          className="pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "32px 32px",
          }}
        />

        <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
          {/* Left: Crisp Headline & Short Subtext */}
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400">
              Project Enquiries
            </p>

            <h2
              id="enquiry-heading"
              className="mt-2.5 font-heading text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-[34px]"
            >
              Looking to optimize your plant or process?
            </h2>

            <p className="mt-2.5 text-sm leading-relaxed text-white/75 sm:text-base">
              Speak directly with our process engineers about custom systems, upgrades, or technical specs.
            </p>
          </div>

          {/* Right: Focused Action */}
          <div className="flex shrink-0 items-center lg:pl-8">
            <Button
              href="/contact"
              size="md"
              variant="light"
              className="font-heading text-brand-medium transition-transform duration-300 hover:translate-x-1"
              circleClassName="h-8 w-8"
            >
              Request a consultation
            </Button>
          </div>
        </div>
      </div>
    </Container>
  );
}