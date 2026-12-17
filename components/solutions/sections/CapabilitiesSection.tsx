"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { CapabilitiesSectionData } from "../types";

const EASE_OUT_POW: [number, number, number, number] = [0.25, 1, 0.5, 1];

const pad = (n: number) => String(n).padStart(2, "0");

export default function CapabilitiesSection({
  data,
}: {
  data: CapabilitiesSectionData;
}) {
  const reduce = useReducedMotion() ?? false;

  const fadeUp = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.85, ease: EASE_OUT_POW, delay },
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

      {/* CAPABILITIES: Bordered 2-column card grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        {data.items.map((item, index) => (
          <motion.article
            key={item.title}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors duration-300 hover:border-[#102C59]/30"
            {...fadeUp((index % 2) * 0.08)}
          >
            {item.image && (
              <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-slate-200 bg-slate-100">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.04]"
                />
              </div>
            )}

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-heading text-h3 font-semibold leading-snug tracking-tight group-hover:text-brand-blue">
                  {item.title}
                </h3>
                <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold tabular-nums text-red-600">
                  {pad(index + 1)}
                </span>
              </div>

              <p className="mt-3 text-small leading-7 text-slate-600">
                {item.description}
              </p>
            </div>

          </motion.article>
        ))}
      </div>
    </div>
  );
}