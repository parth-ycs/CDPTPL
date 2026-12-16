"use client";

import { useRef } from "react";
import { useReducedMotion, useScroll, useTransform } from "framer-motion";

import type { SBUListItem } from "@/data/sbus";
import StackCard from "@/components/solutions/stacking-card";

export default function SolutionsIndexClient({
  sbus,
}: {
  sbus: SBUListItem[];
}) {
  const reduce = !!useReducedMotion();
  const stackRef = useRef<HTMLDivElement>(null);
  const total = sbus.length;

  const { scrollYProgress } = useScroll({
    target: stackRef,
    offset: ["start start", "end end"],
  });

  const progress = useTransform(scrollYProgress, (v) =>
    total > 1 ? v * (total - 1) : 0,
  );

  return (
    <section
      id="sbu-directory"
      className="relative z-20 overflow-x-clip bg-pale pt-10 sm:pt-16"
    >
      <div ref={stackRef} className="relative">
        {sbus.map((sbu, index) => (
          <StackCard
            key={sbu.slug}
            sbu={sbu}
            index={index}
            total={total}
            progress={progress}
            reduce={reduce}
          />
        ))}
      </div>
    </section>
  );
}