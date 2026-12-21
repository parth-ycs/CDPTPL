"use client";

import { Fragment, memo, useEffect, useMemo, useRef, useState } from "react";
import {
  BadgeCheck,
  Clock,
  HandCoins,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";

import { aboutPageData } from "@/data/about";
import WhatWeStandForSection from "./WhatWeStandForSection";

type MissionParameter = "Safety" | "Quality" | "Time" | "Cost";

type StoryItem = {
  id: string;
  title: string;
  description: string;
  highlight?: string;
  background: string;
  parameters?: MissionParameter[];
};

function parameterIcon(label: MissionParameter): LucideIcon {
  switch (label) {
    case "Safety":
      return ShieldCheck;
    case "Quality":
      return BadgeCheck;
    case "Time":
      return Clock;
    case "Cost":
      return HandCoins;
    default: {
      const _exhaustive: never = label;
      throw new Error(`Unhandled mission parameter: ${_exhaustive}`);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Timing                                                              */
/* ------------------------------------------------------------------ */

const REVEAL = 0.5;
const HOLD = 0.3;
const TRANSITION = 1 - REVEAL - HOLD;

const SCROLL_PER_ITEM = 1.15;
const FINAL_HOLD = 0.15;
const OVERLAY_DURATION = 1;

const DAMPING = 7;

const RISE = 14;

/* ------------------------------------------------------------------ */
/* Responsive Layout Presets                                           */
/* ------------------------------------------------------------------ */

type LayoutConfig = {
  dividerTop: number;
  activeTop: number;
  descriptionTop: number;
  queueStart: number;
  queueMaxSpan: number;
  queueScale: number;
  queueOpacity: number;
  maxGap: number;
};

const DESKTOP_LAYOUT: LayoutConfig = {
  dividerTop: 46,
  activeTop: 51,
  descriptionTop: 52,
  queueStart: 16,
  queueMaxSpan: 24,
  queueScale: 0.58,
  queueOpacity: 0.43,
  maxGap: 9,
};

const TABLET_LAYOUT: LayoutConfig = {
  dividerTop: 34,
  activeTop: 38,
  descriptionTop: 52,
  queueStart: 12,
  queueMaxSpan: 17,
  queueScale: 0.56,
  queueOpacity: 0.4,
  maxGap: 8,
};

const MOBILE_LAYOUT: LayoutConfig = {
  dividerTop: 28,
  activeTop: 32,
  descriptionTop: 45,
  queueStart: 9,
  queueMaxSpan: 14,
  queueScale: 0.55,
  queueOpacity: 0.38,
  maxGap: 6.5,
};

function getLayoutConfig(width: number, height: number): LayoutConfig {
  const isShort = height < 680;

  if (width >= 1024) {
    return isShort
      ? { ...DESKTOP_LAYOUT, queueStart: 12, queueMaxSpan: 20, queueScale: 0.5 }
      : DESKTOP_LAYOUT;
  }

  if (width >= 640) {
    return isShort
      ? {
          ...TABLET_LAYOUT,
          dividerTop: 30,
          activeTop: 34,
          descriptionTop: 47,
          queueStart: 8,
        }
      : TABLET_LAYOUT;
  }

  return isShort
    ? {
        ...MOBILE_LAYOUT,
        dividerTop: 24,
        activeTop: 28,
        descriptionTop: 41,
        queueStart: 7,
        queueMaxSpan: 12,
      }
    : MOBILE_LAYOUT;
}

/* ------------------------------------------------------------------ */
/* Math helpers                                                        */
/* ------------------------------------------------------------------ */

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(Math.max(value, min), max);

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const smoothstep = (value: number) => {
  const x = clamp(value);
  return x * x * (3 - 2 * x);
};

const easeInOutPow = (value: number, power = 3) => {
  const t = clamp(value);
  return t < 0.5
    ? Math.pow(2, power - 1) * Math.pow(t, power)
    : 1 - Math.pow(-2 * t + 2, power) / 2;
};

const queueGap = (count: number, layout: LayoutConfig) =>
  count > 1 ? Math.min(layout.maxGap, layout.queueMaxSpan / (count - 1)) : layout.maxGap;

const queueTop = (index: number, count: number, layout: LayoutConfig) =>
  layout.queueStart + index * queueGap(count, layout);

function getHighlightIndexes(text: string, highlight = "") {
  const words = text.split(/\s+/);

  const normalize = (word: string) =>
    word.toLowerCase().replace(/[^\w]/g, "");

  const target = highlight.split(/\s+/).map(normalize).filter(Boolean);
  const normalized = words.map(normalize);

  if (!target.length) return new Set<number>();

  for (let i = 0; i <= normalized.length - target.length; i++) {
    if (target.every((word, index) => normalized[i + index] === word)) {
      return new Set(target.map((_, index) => i + index));
    }
  }

  return new Set<number>();
}

/* ------------------------------------------------------------------ */
/* Text reveal                                                         */
/* ------------------------------------------------------------------ */

const revealAmount = (
  progress: number,
  count: number,
  index: number,
  soft: number
) => smoothstep((progress * (count + soft) - index) / soft);

const AnimatedHeading = memo(function AnimatedHeading({
  title,
  progress,
  className = "",
}: {
  title: string;
  progress: number;
  className?: string;
}) {
  const letters = title.split("");

  return (
    <h2 className={className}>
      {letters.map((letter, index) => {
        const amount = revealAmount(progress, letters.length, index, 4);

        return (
          <span
            key={`${letter}-${index}`}
            style={{ color: `rgba(255,255,255,${0.18 + amount * 0.82})` }}
          >
            {letter}
          </span>
        );
      })}
    </h2>
  );
});

const AnimatedDescription = memo(function AnimatedDescription({
  item,
  progress,
}: {
  item: StoryItem;
  progress: number;
}) {
  const words = useMemo(
    () => item.description.split(/\s+/),
    [item.description]
  );

  const highlighted = useMemo(
    () => getHighlightIndexes(item.description, item.highlight),
    [item.description, item.highlight]
  );

  return (
    <p className="max-w-[620px] text-[clamp(1.125rem,2.4vw,2rem)] font-light leading-[1.35] tracking-[-0.015em]">
      {words.map((word, index) => {
        const amount = revealAmount(progress, words.length, index, 3);
        const baseColor = highlighted.has(index) ? "96,165,250" : "255,255,255";

        return (
          <Fragment key={`${word}-${index}`}>
            <span
              style={{
                display: "inline-block",
                color: `rgba(${baseColor},${0.15 + amount * 0.85})`,
                transform: `translate3d(0, ${(1 - amount) * RISE}px, 0)`,
                willChange: "transform, color",
              }}
            >
              {word}
            </span>
            {index !== words.length - 1 ? " " : ""}
          </Fragment>
        );
      })}
    </p>
  );
});

const headingClass =
  "font-heading text-[clamp(2.5rem,7.2vw,6.25rem)] font-light leading-[0.95] tracking-[-0.06em] lg:max-w-[46%] lg:tracking-[-0.075em]";

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

export default function VisionMissionSection() {
  const sectionRef = useRef<HTMLElement>(null);

  const targetRef = useRef(0);
  const currentRef = useRef(0);

  const [progress, setProgress] = useState(0);
  const [layout, setLayout] = useState<LayoutConfig>(DESKTOP_LAYOUT);

  const items = aboutPageData.visionMission.items as StoryItem[];
  const itemCount = items.length;

  const totalTimeline = itemCount;

  useEffect(() => {
    const updateLayout = () => {
      setLayout(getLayoutConfig(window.innerWidth, window.innerHeight));
    };

    updateLayout();
    window.addEventListener("resize", updateLayout);
    return () => window.removeEventListener("resize", updateLayout);
  }, []);

  useEffect(() => {
    if (!itemCount) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let raf = 0;
    let running = false;
    let last = 0;

    const measure = () => {
      const el = sectionRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();

      const scrollDistance =
        rect.height -
        (FINAL_HOLD + OVERLAY_DURATION + 1) * window.innerHeight;

      if (scrollDistance <= 0) return;

      targetRef.current = clamp(-rect.top / scrollDistance);
    };

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      const diff = targetRef.current - currentRef.current;

      if (reduceMotion || Math.abs(diff) < 0.00008) {
        currentRef.current = targetRef.current;
        setProgress(currentRef.current);
        running = false;
        return;
      }

      currentRef.current += diff * (1 - Math.exp(-dt * DAMPING));
      setProgress(currentRef.current);
      raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (running) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onScroll = () => {
      measure();
      kick();
    };

    measure();
    currentRef.current = targetRef.current;
    setProgress(currentRef.current);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [itemCount]);

  if (!itemCount) return null;

  /* -------------------------------------------------------------- */
  /* Timeline -> phases                                              */
  /* -------------------------------------------------------------- */

  const timeline = clamp(progress * totalTimeline, 0, totalTimeline);
  const activeIndex = Math.min(Math.floor(timeline), itemCount - 1);
  const phase = timeline - activeIndex;
  const hasNext = activeIndex < itemCount - 1;

  const revealP = easeInOutPow(phase / REVEAL, 2);

  const transP = hasNext
    ? easeInOutPow((phase - REVEAL - HOLD) / TRANSITION, 3)
    : 0;

  const nextIndex = activeIndex + 1;

  /* Background */

  const backgroundItem = items[activeIndex];
  const incomingBackground = hasNext ? items[nextIndex] : null;
  const bgBlend = smoothstep(transP);

  const bgScaleActive = 1.02 + phase * 0.05;
  const bgScaleIncoming = 1.02;

  /* Divider */

  const lineProgress = smoothstep(timeline / totalTimeline);
  const lineScale = 0.14 + lineProgress * 0.86;

  /* -------------------------------------------------------------- */
  /* Per-item visual state                                           */
  /* -------------------------------------------------------------- */

  const getState = (index: number) => {
    if (index < activeIndex) {
      return {
        top: lerp(
          queueTop(index, activeIndex, layout),
          queueTop(index, activeIndex + 1, layout),
          transP
        ),
        scale: layout.queueScale,
        opacity: layout.queueOpacity,
        headingProgress: 1,
        descOpacity: 0,
        descProgress: 0,
      };
    }

    if (index === activeIndex) {
      return {
        top: lerp(
          layout.activeTop,
          queueTop(index, index + 1, layout),
          transP
        ),
        scale: lerp(1, layout.queueScale, transP),
        opacity: lerp(1, layout.queueOpacity, transP),
        headingProgress: revealP,
        descOpacity: 1 - smoothstep(transP / 0.4),
        descProgress: revealP,
      };
    }

    if (index === nextIndex && transP > 0) {
      return {
        top: layout.activeTop,
        scale: 1,
        opacity: smoothstep((transP - 0.45) / 0.55),
        headingProgress: 0,
        descOpacity: smoothstep((transP - 0.6) / 0.4),
        descProgress: 0,
      };
    }

    return {
      top: layout.activeTop,
      scale: 1,
      opacity: 0,
      headingProgress: 0,
      descOpacity: 0,
      descProgress: 0,
    };
  };

  const displayNumber = Math.min(
    hasNext && transP > 0.5 ? nextIndex : activeIndex,
    itemCount - 1
  );

  return (
    <>
      <section
        ref={sectionRef}
        className="relative z-10 ml-[calc(50%-50vw)] w-screen bg-[#061426]"
        style={{
          height: `${
            (totalTimeline * SCROLL_PER_ITEM +
              FINAL_HOLD +
              OVERLAY_DURATION +
              1) *
            100
          }svh`,
        }}
      >
        <div className="sticky top-0 h-[100svh] min-h-[540px] w-full overflow-hidden text-white">
          {/* BACKGROUND */}
          <div className="absolute inset-0">
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url("${backgroundItem.background}")`,
                opacity: 1 - bgBlend,
                transform: `scale(${bgScaleActive})`,
                willChange: "transform, opacity",
              }}
            />

            {incomingBackground && (
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                  backgroundImage: `url("${incomingBackground.background}")`,
                  opacity: bgBlend,
                  transform: `scale(${bgScaleIncoming})`,
                  willChange: "transform, opacity",
                }}
              />
            )}

            <div className="absolute inset-0 bg-[#041426]/65 sm:bg-[#041426]/60" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#041426]/45 via-transparent to-[#041426]/30" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#041426]/40 via-transparent to-[#041426]/20" />
          </div>

          {/* CONTENT */}
          <div className="relative z-10 mx-auto h-full w-full max-w-[1440px] px-5 sm:px-10 lg:px-16">
            {/* SHARED DIVIDER */}
            <div
              className="absolute left-5 right-5 h-px bg-white/20 sm:left-10 sm:right-10 lg:left-16 lg:right-16"
              style={{ top: `${layout.dividerTop}%` }}
            >
              <div
                className="h-full w-full bg-white/80"
                style={{
                  transform: `scaleX(${lineScale})`,
                  transformOrigin: "left center",
                  willChange: "transform",
                }}
              />

              <span className="absolute -top-[2px] left-0 h-[5px] w-[5px] rounded-full bg-red-500" />

              <span
                className="absolute -top-[2px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-white shadow-[0_0_12px_2px_rgba(255,255,255,0.55)]"
                style={{ left: `${lineScale * 100}%` }}
              />
            </div>

            {/* HEADINGS */}
            {items.map((item, index) => {
              const s = getState(index);
              const isActive = index === activeIndex;

              return (
                <div
                  key={item.id}
                  className="absolute left-5 right-5 sm:left-10 sm:right-10 lg:left-16 lg:right-16"
                  style={{
                    top: `${s.top}%`,
                    opacity: s.opacity,
                    transform: `scale(${s.scale})`,
                    transformOrigin: "left top",
                    pointerEvents: isActive ? "auto" : "none",
                    willChange: "top, transform, opacity",
                  }}
                >
                  <AnimatedHeading
                    title={item.title}
                    progress={s.headingProgress}
                    className={headingClass}
                  />
                </div>
              );
            })}

            {/* DESCRIPTIONS */}
            {items.map((item, index) => {
              const s = getState(index);
              const isActive = index === activeIndex;

              return (
                <div
                  key={`description-${item.id}`}
                  className="absolute left-5 right-5 sm:left-10 sm:right-10 lg:left-16 lg:right-16"
                  style={{
                    top: `${layout.descriptionTop}%`,
                    opacity: s.descOpacity,
                    transform: `translate3d(0, ${(1 - s.descOpacity) * 14}px, 0)`,
                    pointerEvents: isActive ? "auto" : "none",
                    willChange: "transform, opacity",
                  }}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
                    <div className="hidden lg:block" />
                    <div className="lg:pt-1">
                      <AnimatedDescription
                        item={item}
                        progress={s.descProgress}
                      />
                      {item.parameters?.length ? (
                        <ul className="mt-5 grid max-w-[620px] grid-cols-4 gap-x-2 gap-y-4 sm:mt-7 sm:gap-x-6 lg:mt-8">
                          {item.parameters.map((label) => {
                            const Icon = parameterIcon(label);
                            return (
                              <li
                                key={label}
                                className="flex flex-col items-center text-center"
                              >
                                <Icon
                                  aria-hidden="true"
                                  className="h-7 w-7 text-white sm:h-9 sm:w-9 lg:h-10 lg:w-10"
                                  strokeWidth={1.6}
                                />
                                <span className="mt-1.5 text-[11px] font-medium tracking-wide text-white/90 sm:mt-2 sm:text-[13px]">
                                  {label}
                                </span>
                              </li>
                            );
                          })}
                        </ul>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* STEP INDICATOR */}
            <div className="absolute bottom-5 right-5 flex items-center gap-3 sm:bottom-8 sm:right-10 sm:gap-4 lg:right-16">
              <span className="text-[11px] font-medium tabular-nums tracking-[0.22em] text-white/60 sm:text-caption">
                {String(displayNumber + 1).padStart(2, "0")} /{" "}
                {String(itemCount).padStart(2, "0")}
              </span>

              <div className="flex items-center gap-1.5">
                {items.map((item, index) => (
                  <span
                    key={item.id}
                    className="h-[2px] rounded-full bg-white transition-all duration-500 ease-out"
                    style={{
                      width: index === displayNumber ? 24 : 10,
                      opacity: index === displayNumber ? 0.9 : 0.25,
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="relative z-20 -mt-[100svh]">
        <WhatWeStandForSection />
      </div>
    </>
  );
}