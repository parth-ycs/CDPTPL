"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { ProcessFlowSectionData } from "@/components/solutions/types";

const EASE_OUT_POW: [number, number, number, number] = [0.25, 1, 0.5, 1];

/**
 * - Works with any number of steps (1, 2, 3, 5, 8...).
 * - Layout: 1 column (vertical timeline) on mobile, 2 columns on md, 3 columns on lg.
 * - The horizontal connector is drawn only between steps in the same row.
 */
export default function ProcessFlowSection({
  data,
}: {
  data: ProcessFlowSectionData;
}) {
  const reduce = useReducedMotion() ?? false;
  const headingId = `${data.id}-heading`;
  const total = data.steps.length;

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
      className="scroll-mt-[88px] rounded-2xl bg-pale py-6 md:py-8"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Header */}
        <motion.div className="max-w-3xl" {...fadeUp()}>
          <h2
            id={headingId}
            className=" font-heading text-h2 font-semibold tracking-tight text-brand-deep"
          >
            {data.heading}
          </h2>
          {data.intro && (
            <p className="mt-4 text-base text-muted">{data.intro}</p>
          )}
        </motion.div>

        {/* Steps */}
        <ol className="mt-12 grid gap-x-6 md:grid-cols-2 md:gap-y-10 lg:grid-cols-3">
          {data.steps.map((step, index) => {
            const number = String(index + 1).padStart(2, "0");
            const isLast = index === total - 1;

            const mdState = isLast
              ? "none"
              : (index + 1) % 2 !== 0
                ? "link"
                : "turn";
            const lgState = isLast
              ? "none"
              : (index + 1) % 3 !== 0
                ? "link"
                : "turn";

            const mdLine = {
              link: "md:block md:-mr-2",
              turn: "md:block md:-mr-3",
              none: "",
            }[mdState];
            const lgLine = {
              link: "lg:block lg:-mr-2",
              turn: "lg:block lg:-mr-3",
              none: "lg:hidden",
            }[lgState];

            return (
              <motion.li
                key={`${step.title}-${index}`}
                className="group relative flex gap-4 md:flex-col md:gap-0"
                {...fadeUp((index % 3) * 0.08)}
              >
                {/* Number + connector */}
                <div className="flex shrink-0 flex-col items-center md:w-full md:flex-row md:gap-4">
                  <span
                    aria-hidden="true"
                    className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-caption font-semibold tabular-nums tracking-wider text-brand-deep shadow-xs transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-105 group-hover:border-brand-blue group-hover:bg-brand-blue group-hover:text-white group-hover:shadow-md"
                  >
                    {number}
                  </span>

                  {/* Vertical connector (mobile) */}
                  {!isLast && (
                    <span
                      aria-hidden="true"
                      className="mt-2 w-px flex-1 bg-gradient-to-b from-line to-slate-300 md:hidden"
                    />
                  )}

                  {/* Horizontal connector (md and up) */}
                  <span
                    aria-hidden="true"
                    className={`hidden h-px flex-1 bg-line transition-colors duration-500 group-hover:bg-brand-blue/40 ${mdLine} ${lgLine}`}
                  />
                </div>

                {/* Wrap-around connector: end of a row -> start of the next row */}
                {mdState === "turn" && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-[-0.75rem] top-5 left-[calc(-100%_-_0.25rem)] hidden h-full rounded-br-2xl border-b border-r border-line md:block lg:hidden"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[calc(100%_+_1.25rem)] left-[calc(-100%_-_0.25rem)] hidden h-5 w-px bg-line md:block lg:hidden"
                    />
                  </>
                )}
                {lgState === "turn" && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute right-[-0.75rem] top-5 left-[calc(-200%_-_1.75rem)] hidden h-full rounded-br-2xl border-b border-r border-line lg:block"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[calc(100%_+_1.25rem)] left-[calc(-200%_-_1.75rem)] hidden h-5 w-px bg-line lg:block"
                    />
                  </>
                )}

                {/* Card */}
                <div className="flex min-w-0 flex-1 flex-col pb-8 md:mt-5 md:pb-0">
                  <article className="relative flex flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-white p-5 transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:-translate-y-1 group-hover:border-brand-blue/30 group-hover:shadow-md">
                    {step.image && (
                      <div className="relative -mx-5 -mt-5 mb-5 aspect-[16/9] overflow-hidden border-b border-line bg-pale">
                        <Image
                          src={step.image.src}
                          alt={step.image.alt}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                          className="object-cover text-transparent transition-transform duration-[1000ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.04]"
                        />
                      </div>
                    )}

                    <h3 className="font-heading text-h3 font-semibold text-brand-deep transition-colors duration-300 group-hover:text-brand-medium">
                      <span className="sr-only">Step {index + 1}: </span>
                      {step.title}
                    </h3>
                    <p className="mt-2 flex-1 text-small leading-6 text-muted">
                      {step.description}
                    </p>

                    {step.output && (
                      <p className="mt-4 flex items-start gap-2 border-t border-line pt-3 text-caption text-muted">
                        <svg
                          viewBox="0 0 20 20"
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-red transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-0.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 10h12m0 0l-5-5m5 5l-5 5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <span>
                          <span className="font-semibold text-brand-deep">
                            Output:{" "}
                          </span>
                          {step.output}
                        </span>
                      </p>
                    )}

                    {/* Bottom accent bar on hover */}
                  </article>
                </div>
              </motion.li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}