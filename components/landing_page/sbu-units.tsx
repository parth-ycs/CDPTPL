"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Atom,
  Droplets,
  Factory,
  Layers,
  Leaf,
  Settings2,
  type LucideIcon,
} from "lucide-react";
import { memo, useEffect, useState } from "react";
import Container from "@/components/container";
import type { SBUListItem } from "@/data/sbus";

type Point = [number, number];

/** Pointy-top regular hex: vertex on top and bottom, vertical flats left and right. */
type Geometry = {
  vw: number;
  vh: number;
  cx: number;
  cy: number;
  rOut: number;
  rIn: number;
  gap: number;
  corner: number;
};

const DESKTOP = geometry(352, 214, 12, 10);
const MOBILE = geometry(168, 102, 7, 6);

/** Clockwise from the top-left edge, matching the brand diagram. */
const FACETS: Array<{
  slug: string;
  lines: [string, string];
  detail: string;
  rotate: number;
  Icon: LucideIcon;
}> = [
  {
    slug: "process-equipment-separation",
    lines: ["Process Equipment", "& Separation"],
    detail:
      "Columns, Reactors, Heat exchangers, Evaporators, Mass transfer internals",
    rotate: -30,
    Icon: Settings2,
  },
  {
    slug: "process-plants-and-epc",
    lines: ["Process Plants", "& EPC"],
    detail:
      "Turnkey process plants, Engineering, Procurement, Project execution",
    rotate: 30,
    Icon: Factory,
  },
  {
    slug: "green-process-technologies",
    lines: ["Green Process", "Technologies"],
    detail:
      "Green chemicals, Carbon utilization, SAF, Biomass & circular technologies",
    rotate: -90,
    Icon: Leaf,
  },
  {
    slug: "membranes-and-advanced-separation",
    lines: ["Membranes &", "Advanced Separation"],
    detail: "Specialty membranes, Advanced gas separation membranes",
    rotate: -30,
    Icon: Layers,
  },
  {
    slug: "hydrogen-and-new-energy",
    lines: ["Hydrogen &", "New Energy"],
    detail:
      "Green hydrogen, Electrolyzer integration, Emerging energy systems",
    rotate: 30,
    Icon: Atom,
  },
  {
    slug: "water-and-wastewater-treatment",
    lines: ["Water &", "Wastewater"],
    detail: "UF, MBR, ETP, ZLD, MEE/MVR, Biological treatment",
    rotate: 90,
    Icon: Droplets,
  },
];

/** Outer-edge start/end angles, degrees, clockwise. 0° = east, increasing clockwise in SVG. */
const EDGE_ANGLES: Array<[number, number]> = [
  [210, 270],
  [270, 330],
  [330, 390],
  [30, 90],
  [90, 150],
  [150, 210],
];

function geometry(rOut: number, rIn: number, gap: number, pad: number): Geometry {
  const vw = Math.sqrt(3) * rOut + pad * 2;
  const vh = 2 * rOut + pad * 2;
  return { vw, vh, cx: vw / 2, cy: vh / 2, rOut, rIn, gap, corner: rOut * 0.048 };
}

function polar(g: Geometry, distance: number, degrees: number): Point {
  const angle = (degrees * Math.PI) / 180;
  return [g.cx + distance * Math.cos(angle), g.cy + distance * Math.sin(angle)];
}

function segmentCorners(g: Geometry, edge: number): Point[] {
  const [a0, a1] = EDGE_ANGLES[edge];
  const half = g.gap / 2;

  const shift = (point: Point, degrees: number, distance: number): Point => {
    const t = (degrees * Math.PI) / 180;
    return [point[0] + -Math.sin(t) * distance, point[1] + Math.cos(t) * distance];
  };

  return [
    shift(polar(g, g.rOut, a0), a0, half),
    shift(polar(g, g.rOut, a1), a1, -half),
    shift(polar(g, g.rIn, a1), a1, -half),
    shift(polar(g, g.rIn, a0), a0, half),
  ];
}

function pointText(point: Point) {
  return `${point[0].toFixed(2)} ${point[1].toFixed(2)}`;
}

function towards(from: Point, to: Point, distance: number): Point {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy) || 1;
  const capped = Math.min(distance, length * 0.32);
  return [from[0] + (dx / length) * capped, from[1] + (dy / length) * capped];
}

function roundedPath(points: Point[], radius: number) {
  const parts: string[] = [];
  const count = points.length;

  for (let index = 0; index < count; index += 1) {
    const prev = points[(index - 1 + count) % count];
    const curr = points[index];
    const next = points[(index + 1) % count];
    const start = towards(curr, prev, radius);
    const end = towards(curr, next, radius);

    if (index === 0) parts.push(`M${pointText(start)}`);
    else parts.push(`L${pointText(start)}`);
    parts.push(`Q${pointText(curr)} ${pointText(end)}`);
  }

  return `${parts.join(" ")} Z`;
}

function segmentPath(g: Geometry, edge: number) {
  return roundedPath(segmentCorners(g, edge), g.corner);
}

/** Same perpendicular gutter as the seams between the six outer boxes. */
function innerHexRadius(g: Geometry) {
  return g.rIn - (g.gap * 2) / Math.sqrt(3);
}

function innerHexPath(g: Geometry) {
  const verts: Point[] = [270, 330, 30, 90, 150, 210].map((deg) =>
    polar(g, innerHexRadius(g), deg),
  );
  return roundedPath(verts, g.corner);
}

/** Area center of the facet, so the label sits in the middle of the box. */
function segmentCenter(g: Geometry, edge: number): Point {
  const corners = segmentCorners(g, edge);
  let twiceArea = 0;
  let cx = 0;
  let cy = 0;

  for (let index = 0; index < corners.length; index += 1) {
    const [x0, y0] = corners[index];
    const [x1, y1] = corners[(index + 1) % corners.length];
    const cross = x0 * y1 - x1 * y0;
    twiceArea += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }

  const area = twiceArea * 3;
  return [cx / area, cy / area];
}

type Props = {
  sbus: SBUListItem[];
};

const FALLBACK_SBUS: SBUListItem[] = FACETS.map((facet, index) => ({
  number: String(index + 1).padStart(2, "0"),
  title: facet.lines.join(" "),
  slug: facet.slug,
  href: `/solutions/${facet.slug}`,
  eyebrow: "Strategic Business Unit",
  description: facet.lines.join(" "),
  image: "",
  imageAlt: facet.lines.join(" "),
  capabilities: [],
}));

export default function SbuUnitsSection({ sbus }: Props) {
  const bySlug = new Map(sbus.map((unit) => [unit.slug, unit]));
  const fromDb = FACETS.map((facet) => bySlug.get(facet.slug)).filter(
    (unit): unit is SBUListItem => Boolean(unit),
  );
  const units = fromDb.length > 0 ? fromDb : FALLBACK_SBUS;
  const [activeSlug, setActiveSlug] = useState(units[0]?.slug ?? "");
  const [paused, setPaused] = useState(false);
  const slugKey = units.map((unit) => unit.slug).join("|");

  useEffect(() => {
    const slugs = slugKey ? slugKey.split("|") : [];
    if (slugs.length === 0) return;
    if (!slugs.includes(activeSlug)) setActiveSlug(slugs[0]);
  }, [slugKey, activeSlug]);

  useEffect(() => {
    const slugs = slugKey ? slugKey.split("|") : [];
    if (slugs.length < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveSlug((current) => {
        const index = slugs.indexOf(current);
        const next = index < 0 ? 0 : (index + 1) % slugs.length;
        return slugs[next];
      });
    }, 3600);

    return () => window.clearInterval(timer);
  }, [slugKey, paused]);

  const activeUnit = units.find((unit) => unit.slug === activeSlug) ?? units[0];
  const activeFacet = FACETS.find((facet) => facet.slug === activeUnit.slug);
  const activeDetail = activeFacet?.detail ?? activeUnit.title;

  return (
    <section
      id="business-units"
      aria-labelledby="sbu-heading"
      className="landing-section relative isolate flex min-h-[calc(100svh-88px)] items-center overflow-hidden bg-[#061018] text-white"
    >
      <SbuBackdrop />

      <Container className="relative z-10 w-full !py-0">
        <h2
          id="sbu-heading"
          className="section-heading mb-8 text-left text-[clamp(1.85rem,3.2vw,3.25rem)] text-white sm:mb-10 lg:mb-12"
        >
          Strategic Business Units
        </h2>

        <div
          className="flex flex-col items-center gap-5"
          onMouseLeave={() => setPaused(false)}
        >
          <div className="sbu-hex-stage relative hidden w-full max-w-[460px] lg:block">
            <BrandHex
              g={DESKTOP}
              units={units}
              activeSlug={activeUnit.slug}
              onActivate={(slug) => {
                setActiveSlug(slug);
                setPaused(true);
              }}
            />
          </div>
          <div className="sbu-hex-stage relative w-[min(72vw,260px)] lg:hidden">
            <BrandHex
              g={MOBILE}
              units={units}
              activeSlug={activeUnit.slug}
              onActivate={(slug) => {
                setActiveSlug(slug);
                setPaused(true);
              }}
            />
          </div>

          <p className="flex min-h-[4.25rem] max-w-[640px] items-center justify-center text-center text-base font-medium leading-snug tracking-wide text-white/90 sm:min-h-[3.5rem] sm:text-lg">
            {activeDetail}
          </p>

          <ol className="grid w-full max-w-[760px] grid-cols-2 gap-2 sm:grid-cols-3 lg:hidden">
            {units.map((unit, index) => {
              const on = unit.slug === activeUnit.slug;
              return (
                <li key={unit.slug}>
                  <Link
                    href={unit.href}
                    onMouseEnter={() => {
                      setActiveSlug(unit.slug);
                      setPaused(true);
                    }}
                    className={`flex h-full items-center rounded-lg border px-3 py-2.5 text-xs font-semibold leading-snug backdrop-blur-md transition duration-500 ${
                      on
                        ? "scale-[1.03] border-white/70 bg-white/22 text-white shadow-[0_0_18px_rgba(158,200,255,0.35)]"
                        : "scale-100 border-white/20 bg-white/8 text-white/75"
                    }`}
                  >
                    {FACETS[index]?.lines.join(" ")}
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}

const SbuBackdrop = memo(function SbuBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      style={{
        contain: "strict",
        transform: "translateZ(0)",
      }}
    >
      <Image
        src="/images/landing-page/sbu-night-plant.jpg"
        alt=""
        fill
        sizes="100vw"
        className="sbu-night-plate object-cover object-[48%_58%]"
        priority
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(4,12,24,0.42) 0%, rgba(4,12,24,0.08) 28%, rgba(4,12,24,0.05) 62%, rgba(2,8,18,0.58) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(62% 58% at 50% 48%, transparent 18%, rgba(3,10,22,0.42) 100%)",
        }}
      />
      <div className="sbu-grain" />
      <style>{`
        .sbu-night-plate {
          transform: translate3d(0, 0, 0) scale(1.08);
          transform-origin: center center;
          animation: sbuNightDrift 22s ease-in-out infinite alternate;
          filter: saturate(1.12) contrast(1.08) brightness(0.92);
          will-change: transform;
          backface-visibility: hidden;
        }

        @keyframes sbuNightDrift {
          from {
            transform: translate3d(0, 0, 0) scale(1.08);
          }
          to {
            transform: translate3d(-1.4%, -1.1%, 0) scale(1.16);
          }
        }

        .sbu-grain {
          position: absolute;
          inset: 0;
          opacity: 0.06;
          mix-blend-mode: overlay;
          background-image: radial-gradient(#000 0.55px, transparent 0.55px);
          background-size: 3px 3px;
          pointer-events: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .sbu-night-plate {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
});

function BrandHex({
  g,
  units,
  activeSlug,
  onActivate,
}: {
  g: Geometry;
  units: SBUListItem[];
  activeSlug: string;
  onActivate: (slug: string) => void;
}) {
  const router = useRouter();
  const logoWidth = ((Math.sqrt(3) * innerHexRadius(g) * 0.58) / g.vw) * 100;
  const facets = FACETS.map((facet, index) => ({ facet, index })).sort((a, b) => {
    const aOn = a.facet.slug === activeSlug ? 1 : 0;
    const bOn = b.facet.slug === activeSlug ? 1 : 0;
    return aOn - bOn;
  });

  const filterId = `sbu-glass-${Math.round(g.vw)}`;
  const glassId = `sbu-fill-${Math.round(g.vw)}`;
  const glassOnId = `sbu-fill-on-${Math.round(g.vw)}`;
  const innerGlassId = `sbu-inner-${Math.round(g.vw)}`;
  const desktop = g.rOut > 250;

  return (
    <div className="relative mx-auto w-full" style={{ aspectRatio: `${g.vw} / ${g.vh}` }}>
      {/* Frosted glass panes — CSS backdrop blur clipped to each hex box */}
      {(() => {
        const innerCorners: Point[] = [270, 330, 30, 90, 150, 210].map((deg) =>
          polar(g, innerHexRadius(g), deg),
        );
        const innerClip = `polygon(${innerCorners
          .map(
            ([x, y]) =>
              `${((x / g.vw) * 100).toFixed(2)}% ${((y / g.vh) * 100).toFixed(2)}%`,
          )
          .join(", ")})`;

        return (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              clipPath: innerClip,
              WebkitClipPath: innerClip,
              background: "rgba(12, 32, 62, 0.12)",
              backdropFilter: "blur(4px) saturate(1.05)",
              WebkitBackdropFilter: "blur(4px) saturate(1.05)",
            }}
          />
        );
      })()}
      {facets.map(({ facet, index }) => {
        const unit = units.find((item) => item.slug === facet.slug);
        if (!unit) return null;
        const on = unit.slug === activeSlug;
        const corners = segmentCorners(g, index);
        const clip = `polygon(${corners
          .map(
            ([x, y]) =>
              `${((x / g.vw) * 100).toFixed(2)}% ${((y / g.vh) * 100).toFixed(2)}%`,
          )
          .join(", ")})`;

        return (
          <div
            key={`frost-${unit.slug}`}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              clipPath: clip,
              WebkitClipPath: clip,
              background: on
                ? "rgba(90, 150, 220, 0.32)"
                : "rgba(14, 36, 68, 0.12)",
              backdropFilter: "blur(5px) saturate(1.12)",
              WebkitBackdropFilter: "blur(5px) saturate(1.12)",
              transition: "background 550ms ease, box-shadow 550ms ease",
              boxShadow: on
                ? "inset 0 0 28px rgba(180, 220, 255, 0.28)"
                : "none",
            }}
          />
        );
      })}

      <svg
        viewBox={`0 0 ${g.vw} ${g.vh}`}
        className="absolute inset-0 h-full w-full overflow-visible drop-shadow-[0_24px_40px_rgba(0,12,36,0.4)]"
        role="img"
        aria-label="Chemdist strategic business units"
      >
        <defs>
          <linearGradient id={glassId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.06" />
            <stop offset="48%" stopColor="#d7ecff" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#9ec8ff" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id={glassOnId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
            <stop offset="45%" stopColor="#dff0ff" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#9ec8ff" stopOpacity="0.28" />
          </linearGradient>
          <linearGradient id={innerGlassId} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.08" />
            <stop offset="42%" stopColor="#edf6ff" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#cfe6ff" stopOpacity="0.05" />
          </linearGradient>
          <filter
            id={filterId}
            x="-35%"
            y="-35%"
            width="170%"
            height="170%"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="blur" />
            <feFlood floodColor="#d6f0ff" floodOpacity="0.7" result="glowColor" />
            <feComposite in="glowColor" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter
            id={`${filterId}-on`}
            x="-45%"
            y="-45%"
            width="190%"
            height="190%"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="4.2" result="blur" />
            <feFlood floodColor="#ffffff" floodOpacity="0.95" result="glowColor" />
            <feComposite in="glowColor" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <path
          d={innerHexPath(g)}
          fill={`url(#${innerGlassId})`}
          stroke="rgba(255,255,255,0.78)"
          strokeWidth={desktop ? 2.4 : 1.7}
          filter={`url(#${filterId})`}
        />

        {facets.map(({ facet, index }) => {
          const unit = units.find((item) => item.slug === facet.slug);
          if (!unit) return null;
          const [x, y] = segmentCenter(g, index);
          const on = unit.slug === activeSlug;
          const fontSize = (desktop ? 21 : 13.5) * (on ? 1.08 : 0.96);
          const iconSize = desktop ? 22 : 13;
          const stroke = on ? (desktop ? 3.4 : 2.4) : (desktop ? 2.2 : 1.6);
          const Icon = facet.Icon;
          const [startAngle, endAngle] = EDGE_ANGLES[index];
          const mid = (startAngle + endAngle) / 2;

          return (
            <g
              key={unit.slug}
              style={{
                transformBox: "view-box",
                transformOrigin: `${(x / g.vw) * 100}% ${(y / g.vh) * 100}%`,
                transform: `rotate(${mid}deg) scale(${on ? 1.06 : 0.98}) rotate(${-mid}deg)`,
                transition: "transform 550ms cubic-bezier(0.22, 1, 0.36, 1)",
                opacity: on ? 1 : 0.78,
              }}
            >
              <path
                d={segmentPath(g, index)}
                fill={on ? `url(#${glassOnId})` : `url(#${glassId})`}
                stroke={on ? "rgba(255,255,255,1)" : "rgba(210,232,255,0.55)"}
                strokeWidth={stroke}
                filter={`url(#${on ? `${filterId}-on` : filterId})`}
                className="cursor-pointer"
                style={{
                  transition:
                    "fill 550ms ease, stroke 550ms ease, stroke-width 550ms ease",
                }}
                onMouseEnter={() => onActivate(unit.slug)}
                onFocus={() => onActivate(unit.slug)}
                onClick={() => router.push(unit.href)}
                tabIndex={0}
                role="link"
                aria-current={on ? "true" : undefined}
                aria-label={`${facet.lines.join(" ")}. ${facet.detail}`}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    router.push(unit.href);
                  }
                }}
              />
              <g
                transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${facet.rotate})`}
                className="pointer-events-none select-none"
              >
                <foreignObject
                  x={-iconSize / 2}
                  y={-fontSize * 2.35}
                  width={iconSize}
                  height={iconSize}
                  className="overflow-visible"
                >
                  <div className="flex h-full w-full items-center justify-center">
                    <Icon
                      size={iconSize}
                      color="#ffffff"
                      strokeWidth={on ? 2.35 : 2}
                    />
                  </div>
                </foreignObject>
                {facet.lines.map((line, lineIndex) => (
                  <text
                    key={line}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffffff"
                    y={lineIndex === 0 ? -fontSize * 0.38 : fontSize * 0.82}
                    style={{
                      fontSize,
                      fontWeight: on ? 800 : 650,
                      fontFamily: "var(--font-heading), Arial, Helvetica, sans-serif",
                      paintOrder: "stroke fill",
                      stroke: on ? "rgba(4,14,30,0.78)" : "rgba(4,14,30,0.65)",
                      strokeWidth: desktop ? (on ? 3.6 : 2.8) : (on ? 2.8 : 2.2),
                    }}
                  >
                    {line}
                  </text>
                ))}
              </g>
            </g>
          );
        })}
      </svg>

      <Link
        href="/"
        aria-label="Chemdist home"
        className="absolute left-1/2 top-1/2 z-10"
        style={{ width: `${logoWidth}%`, translate: "-50% -50%" }}
      >
        <Image
          src="/images/logo-mark.png"
          alt="Chemdist"
          width={654}
          height={540}
          className="relative h-auto w-full brightness-0 invert drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)]"
          priority
        />
      </Link>
    </div>
  );
}
