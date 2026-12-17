"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { PerformanceSustainabilitySectionData } from "@/components/solutions/types";

const EASE_OUT_POW: [number, number, number, number] = [0.25, 1, 0.5, 1];

export default function PerformanceSustainabilitySection({
  data,
}: {
  data: PerformanceSustainabilitySectionData;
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
            className="mt-3 font-heading text-h2 font-semibold tracking-tight text-brand-deep"
          >
            {data.heading}
          </h2>
          {data.intro && (
            <p className="mt-4 text-lead text-muted">{data.intro}</p>
          )}
        </motion.div>

        {/* Metric Cards */}
        {/* Open Hairline Metric Matrix (no boxes, no red) */}
        <div className="mt-10 grid grid-cols-1 border-t border-line sm:grid-cols-2 lg:grid-cols-3">
          {data.metrics.map((metric, index) => (
            <motion.article
              key={`${metric.title}-${index}`}
              className="group flex flex-col justify-between border-b border-line py-8 pr-6 transition-colors duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] hover:bg-pale/70 sm:px-6 lg:border-r lg:[&:nth-child(3n)]:border-r-0"
              {...fadeUp((index % 3) * 0.06)}
            >
              <div>
                <p className="text-caption font-medium uppercase tracking-[0.14em] text-brand-blue">
                  {metric.category ?? "Performance"}
                </p>

                {metric.value && (
                  <p className="mt-4 font-heading text-h1 font-semibold tabular-nums tracking-tight text-brand-deep transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-1">
                    {metric.value}
                  </p>
                )}

                <h3 className="mt-3 font-heading text-h3 font-semibold text-ink">
                  {metric.title}
                </h3>

                <p className="mt-2 text-small leading-6 text-muted">
                  {metric.description}
                </p>
              </div>
            </motion.article>
          ))}
        </div>

      </div>
    </section>
  );
}
