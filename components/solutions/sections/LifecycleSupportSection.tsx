"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LifecycleSupportSectionData } from "@/components/solutions/types";

const EASE_OUT_POW: [number, number, number, number] = [0.25, 1, 0.5, 1];

export default function LifecycleSupportSection({
  data,
}: {
  data: LifecycleSupportSectionData;
}) {
  const reduce = useReducedMotion() ?? false;
  const headingId = `${data.id}-heading`;

  const fadeUp = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.15 },
    transition: { duration: 0.8, ease: EASE_OUT_POW, delay },
  });

  return (
    <section
      id={data.id}
      aria-labelledby={headingId}
      className="scroll-mt-[88px] py-6 md:py-8"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Header */}
        <motion.div className="max-w-3xl" {...fadeUp()}>
          
          <h2
            id={headingId}
            className="font-heading text-h2 font-semibold tracking-tight text-brand-deep"
          >
            {data.heading}
          </h2>
          {data.intro && (
            <p className="mt-4 text-lead text-muted">{data.intro}</p>
          )}
        </motion.div>

        {/* Support Cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((item, index) => (
            <motion.article
              key={`${item.title}-${index}`}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white p-6 transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] hover:-translate-y-1 hover:border-brand-red/30 hover:bg-pale/40 hover:shadow-md"
              {...fadeUp((index % 3) * 0.08)}
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-pale text-caption font-semibold tabular-nums text-brand-red transition-colors duration-300 group-hover:bg-brand-red group-hover:text-white">
                {String(index + 1).padStart(2, "0")}
              </span>

              <h3 className="mt-4 font-heading text-h3 font-semibold text-brand-deep transition-colors duration-300 group-hover:text-brand-medium">
                {item.title}
              </h3>

              <p className="mt-2 text-small leading-6 text-muted">
                {item.description}
              </p>

            </motion.article>
          ))}
        </div>

      </div>
    </section>
  );
}