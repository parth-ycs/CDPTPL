"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ServicesSectionData } from "../types";

const EASE_OUT_POW: [number, number, number, number] = [0.25, 1, 0.5, 1];

const pad = (n: number) => String(n).padStart(2, "0");

export default function ServicesSection({
  data,
}: {
  data: ServicesSectionData;
}) {
  const reduce = useReducedMotion() ?? false;

  const fadeUp = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.8, ease: EASE_OUT_POW, delay },
  });

  return (
    <div className="bg-white text-[#102C59]">
      {/* HEADER */}
      <motion.div {...fadeUp()}>
        <h2 className="mt-5 font-heading text-h2 font-semibold">
          {data.heading}
        </h2>

        {data.intro && (
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            {data.intro}
          </p>
        )}
      </motion.div>

      {/* SERVICES: Full-width editorial rows */}
      <div className="mt-10 border-t border-slate-200">
        {data.items.map((item, index) => (
          <motion.article
            key={item.title}
            className="group relative grid grid-cols-1 gap-3 border-b border-slate-200 py-6 transition-colors duration-300 hover:bg-slate-50/70 md:grid-cols-12 md:items-baseline md:gap-8 md:px-3"
            {...fadeUp(index * 0.05)}
          >
            {/* Hover left accent bar */}
            <span className="text-xs font-semibold tabular-nums text-red-600 md:col-span-1">
              {pad(index + 1)}
            </span>

            <h3 className="font-heading text-h3 font-semibold leading-snug tracking-tight transition-transform duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:translate-x-1 md:col-span-4">
              {item.title}
            </h3>

            <p className="text-small leading-7 text-slate-600 md:col-span-7">
              {item.description}
            </p>
          </motion.article>
        ))}
      </div>
    </div>
  );
}