"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { TechnicalSpecificationsSectionData } from "@/components/solutions/types";

const EASE_OUT_POW: [number, number, number, number] = [0.25, 1, 0.5, 1];

export default function TechnicalSpecificationsSection({
  data,
}: {
  data: TechnicalSpecificationsSectionData;
}) {
  const reduce = useReducedMotion() ?? false;
  const headingId = `${data.id}-heading`;
  const hasImage = Boolean(data.image);

  const fadeUp = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.8, ease: EASE_OUT_POW, delay },
  });

  return (
    <section
      id={data.id}
      aria-labelledby={headingId}
      className="scroll-mt-28 py-6 md:py-5"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Header */}
        <motion.div className="max-w-3xl" {...fadeUp()}>
          <h2
            id={headingId}
            className="mt-3 font-heading text-h2 font-semibold text-[#102C59]"
          >
            {data.heading}
          </h2>
          {data.intro && (
            <p className="mt-4 text-base leading-7 text-slate-600">
              {data.intro}
            </p>
          )}
        </motion.div>

        <div
          className={`mt-10 grid items-start gap-8 ${
            hasImage
              ? "lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-10"
              : ""
          }`}
        >
          {/* Specs table */}
          <motion.dl
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            {...fadeUp(0.08)}
          >
            {data.items.map((item, index) => (
              <div
                key={`${item.name}-${index}`}
                className={`group relative grid gap-1 px-6 py-4 transition-colors duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] hover:bg-brand-red/[0.03] sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-8 ${
                  index % 2 === 0 ? "bg-slate-50/70" : "bg-white"
                } ${index !== 0 ? "border-t border-slate-100" : ""}`}
              >
               
                <dt className="text-sm font-semibold text-brand-deep transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-1">
                  {item.name}
                </dt>
                <dd className="text-sm leading-6 text-slate-600 transition-colors duration-300 group-hover:text-slate-900">
                  {item.value}
                </dd>
              </div>
            ))}
          </motion.dl>

          {/* Image */}
          {data.image && (
            <motion.figure
              className="group lg:sticky lg:top-28"
              {...fadeUp(0.14)}
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:border-[#102C59]/25 group-hover:shadow-md">
                <Image
                  src={data.image.src}
                  alt={data.image.alt}
                  fill
                  sizes="(min-width: 1024px) 30vw, 100vw"
                  className="object-contain p-6 transition-transform duration-[1000ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.04]"
                />
              </div>
              {data.image.caption && (
                <figcaption className="mt-3 text-center text-xs leading-5 text-slate-500 transition-colors duration-300 group-hover:text-slate-700">
                  {data.image.caption}
                </figcaption>
              )}
            </motion.figure>
          )}
        </div>
      </div>
    </section>
  );
}