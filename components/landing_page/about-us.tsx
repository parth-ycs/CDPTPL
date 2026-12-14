"use client";

import Image from "next/image";
import { useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { aboutSectionData, aboutValues } from "@/data/about";
import Button from "@/components/ui/button";
import Container from "../container";

const ASSET_V = "20261214restore";
const SITE_SRC = `/images/about-us/landing_page-site.png?v=${ASSET_V}`;
const FACTORY_SRC = `/images/about-us/landing_page-factory.png?v=${ASSET_V}`;
const FOREGROUND_SRC = `/images/about-us/landing_page-foreground.png?v=${ASSET_V}`;
const RISE_MASK_SRC = `/images/about-us/landing_page-rise-mask.png?v=${ASSET_V}`;
const FINAL_SRC = "/images/about-us/landing_page.png";

// Tower groups split at skyline gaps (from scripts/build-about-factory.mjs),
// as left/right insets in % of the image box. Outer edges are opened to 0.
// `rise` starts each group fully below the tree line (ground 80% - top + margin).
const TOWERS = [
  { l: 0, r: 78.1, rise: 62, delay: 0.5 },
  { l: 21.8, r: 63.8, rise: 64, delay: 1.2 },
  { l: 36.1, r: 59.6, rise: 35, delay: 1.9 },
  { l: 40.3, r: 41.1, rise: 79, delay: 0 },
  { l: 58.8, r: 33.6, rise: 58, delay: 0.8 },
  { l: 66.3, r: 14.1, rise: 70, delay: 0.3 },
  { l: 85.8, r: 0, rise: 45, delay: 1.5 },
];
const RISE_DURATION_S = 3.6;
const SETTLE_AT_S =
  Math.max(...TOWERS.map((tower) => tower.delay)) + RISE_DURATION_S;

const RISE_MASK_STYLE: CSSProperties = {
  maskImage: `url(${RISE_MASK_SRC})`,
  WebkitMaskImage: `url(${RISE_MASK_SRC})`,
  maskSize: "contain",
  WebkitMaskSize: "contain",
  maskPosition: "right center",
  WebkitMaskPosition: "right center",
  maskRepeat: "no-repeat",
  WebkitMaskRepeat: "no-repeat",
};

export default function AboutUsSection() {
  const data = aboutSectionData;
  const sectionRef = useRef<HTMLElement>(null);
  const wasInView = useRef(false);
  const [runId, setRunId] = useState(0);
  const reduceMotion = useReducedMotion();
  const inView = useInView(sectionRef, {
    once: false,
    amount: 0.35,
  });

  // Restart the rise every time this section scrolls back into view.
  useEffect(() => {
    if (inView && !wasInView.current && !reduceMotion) {
      setRunId((id) => id + 1);
    }
    wasInView.current = inView;
  }, [inView, reduceMotion]);

  // Keep the finished plant visible after leaving; remount on re-entry replays.
  const play = Boolean(!reduceMotion && runId > 0);

  return (
    <section
      ref={sectionRef}
      id="about-us"
      className="relative w-full overflow-hidden bg-white sm:pb-15 lg:pb-18 xl:pb-25"
    >
      <Container className="relative z-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12 xl:gap-16">
          <div className="relative min-w-0">
            <h2 className="section-heading max-w-[620px]">
              {data.headingStart}{" "}
              <span className="text-brand-blue">{data.headingHighlight}</span>
            </h2>

            <p className="mt-6 max-w-[590px] text-[15px] leading-7 text-slate-600 sm:text-base sm:leading-8">
              {data.description}
            </p>

            <div className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-4 xl:gap-6">
              {aboutValues.map(({ title, description, Icon }, index) => (
                <div
                  key={title}
                  className={`flex min-w-0 items-start gap-3 ${
                    index > 0
                      ? "sm:border-l sm:border-slate-200 sm:pl-4 xl:pl-5"
                      : ""
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className="mt-0.5 h-7 w-7 shrink-0 text-[#102c59] xl:h-8 xl:w-8"
                    strokeWidth={1.6}
                  />

                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold leading-5 text-[#102c59] xl:text-[15px]">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-500 xl:text-[13px]">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Button
              href={data.cta.href}
              size="sm"
              variant="light"
              className="mt-9 py-1 text-sm font-heading"
              circleClassName="h-8 w-8"
            >
              {data.cta.label}
            </Button>
          </div>

          <div className="hidden lg:block" />
        </div>
      </Container>

      <div className="absolute inset-y-0 right-[-48px] hidden w-[55%] lg:block">
        {reduceMotion ? (
          <Image
            src={FINAL_SRC}
            alt={data.image.alt}
            fill
            priority
            sizes="50vw"
            className="object-contain object-right"
          />
        ) : (
          <div className="relative h-full w-full">
            <Image
              src={SITE_SRC}
              alt={data.image.alt}
              fill
              priority
              sizes="50vw"
              className="object-contain object-right"
            />

            <div
              key={`towers-${runId}`}
              aria-hidden="true"
              className={`absolute inset-0 ${play ? "about-towers-settle" : ""}`}
              style={
                {
                  ...RISE_MASK_STYLE,
                  "--settle": `${SETTLE_AT_S}s`,
                } as CSSProperties
              }
            >
              {TOWERS.map((tower) => (
                <div
                  key={`${tower.l}-${runId}`}
                  className={`about-tower absolute inset-0 ${
                    play ? "about-tower-build" : ""
                  }`}
                  style={
                    {
                      "--l": `${tower.l}%`,
                      "--r": `${tower.r}%`,
                      "--rise": `${tower.rise}%`,
                      "--delay": `${tower.delay}s`,
                    } as CSSProperties
                  }
                >
                  <Image
                    src={FACTORY_SRC}
                    alt=""
                    fill
                    priority
                    sizes="50vw"
                    className="object-contain object-right"
                  />
                </div>
              ))}
            </div>

            {/* Seamless single plant once every slice has settled. */}
            <div
              key={`whole-${runId}`}
              aria-hidden="true"
              className={`about-factory-whole absolute inset-0 ${
                play ? "about-factory-whole-show" : ""
              }`}
              style={{ "--settle": `${SETTLE_AT_S}s` } as CSSProperties}
            >
              <Image
                src={FACTORY_SRC}
                alt=""
                fill
                priority
                sizes="50vw"
                className="object-contain object-right"
              />
            </div>

            <Image
              src={FOREGROUND_SRC}
              alt=""
              aria-hidden="true"
              fill
              priority
              sizes="50vw"
              className="object-contain object-right"
            />
          </div>
        )}
      </div>
    </section>
  );
}
