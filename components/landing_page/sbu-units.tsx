"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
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
  rotate: number;
  Icon: LucideIcon;
}> = [
  { slug: "process-equipment-separation", lines: ["Process Equipment", "& Separation"], rotate: -30, Icon: Settings2 },
  { slug: "process-plants-and-epc", lines: ["Process Plants", "& EPC"], rotate: 30, Icon: Factory },
  { slug: "green-process-technologies", lines: ["Green Process", "Technologies"], rotate: -90, Icon: Leaf },
  { slug: "membranes-and-advanced-separation", lines: ["Membranes &", "Advanced Separation"], rotate: -30, Icon: Layers },
  { slug: "hydrogen-and-new-energy", lines: ["Hydrogen &", "New Energy"], rotate: 30, Icon: Atom },
  { slug: "water-and-wastewater-treatment", lines: ["Water &", "Wastewater"], rotate: 90, Icon: Droplets },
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

export default function SbuUnitsSection({ sbus }: Props) {
  const bySlug = new Map(sbus.map((unit) => [unit.slug, unit]));
  const units = FACETS.map((facet) => bySlug.get(facet.slug)).filter(
    (unit): unit is SBUListItem => Boolean(unit),
  );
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

  if (units.length === 0) return null;

  const activeUnit = units.find((unit) => unit.slug === activeSlug) ?? units[0];

  return (
    <section
      id="business-units"
      aria-labelledby="sbu-heading"
      className="relative isolate flex min-h-[calc(100svh-88px)] items-center overflow-hidden bg-[#061018] text-white"
    >
      <SbuBackdrop />

      <Container className="relative z-10 w-full py-10 md:py-12 lg:py-14">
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

          <p className="min-h-[1.4rem] text-center text-[12px] font-medium tracking-[0.22em] text-white/75">
            {activeUnit.name}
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

function SbuBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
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
          transform: scale(1.08);
          animation: sbuNightDrift 22s ease-in-out infinite alternate;
          filter: saturate(1.12) contrast(1.08) brightness(0.92);
        }
        @keyframes sbuNightDrift {
          from { transform: scale(1.08) translate3d(0, 0, 0); }
          to { transform: scale(1.16) translate3d(-1.4%, -1.1%, 0); }
        }
        .sbu-hex-stage {
          animation: sbuHexFloat 7.5s ease-in-out infinite;
          filter: drop-shadow(0 28px 48px rgba(0, 12, 36, 0.45));
        }
        @keyframes sbuHexFloat {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, -8px, 0); }
        }
        .sbu-grain {
          position: absolute;
          inset: 0;
          opacity: 0.06;
          mix-blend-mode: overlay;
          background-image: radial-gradient(#000 0.55px, transparent 0.55px);
          background-size: 3px 3px;
        }
        @media (prefers-reduced-motion: reduce) {
          .sbu-night-plate, .sbu-hex-stage {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}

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
      <svg
        viewBox={`0 0 ${g.vw} ${g.vh}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        role="img"
        aria-label="Chemdist strategic business units"
      >
        <defs>
          <linearGradient id={glassId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.22" />
            <stop offset="48%" stopColor="#d7ecff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#9ec8ff" stopOpacity="0.12" />
          </linearGradient>
          <linearGradient id={glassOnId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.42" />
            <stop offset="50%" stopColor="#e8f4ff" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#b9dcff" stopOpacity="0.26" />
          </linearGradient>
          <linearGradient id={innerGlassId} x1="0.15" y1="0" x2="0.85" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
            <stop offset="42%" stopColor="#edf6ff" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#cfe6ff" stopOpacity="0.2" />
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
          const fontSize = (desktop ? 17.5 : 11.2) * (on ? 1.04 : 0.96);
          const iconSize = desktop ? 21 : 13;
          const stroke = desktop ? 2.4 : 1.7;
          const Icon = facet.Icon;

          return (
            <g key={unit.slug} filter={`url(#${filterId})`}>
              <path
                d={segmentPath(g, index)}
                fill={on ? `url(#${glassOnId})` : `url(#${glassId})`}
                stroke={on ? "rgba(255,255,255,0.98)" : "rgba(210,232,255,0.58)"}
                strokeWidth={stroke}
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
                aria-label={facet.lines.join(" ")}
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
                  <div xmlns="http://www.w3.org/1999/xhtml" className="flex h-full w-full items-center justify-center">
                    <Icon
                      size={iconSize}
                      color={on ? "#ffffff" : "#d7ecff"}
                      strokeWidth={1.85}
                    />
                  </div>
                </foreignObject>
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#ffffff"
                  y={-fontSize * 0.38}
                  style={{
                    fontSize,
                    fontWeight: on ? 800 : 650,
                    fontFamily: "var(--font-heading), Arial, Helvetica, sans-serif",
                    paintOrder: "stroke",
                    stroke: "rgba(6,18,36,0.45)",
                    strokeWidth: 1.1,
                  }}
                >
                  {facet.lines[0]}
                </text>
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#ffffff"
                  y={fontSize * 0.82}
                  style={{
                    fontSize,
                    fontWeight: on ? 800 : 650,
                    fontFamily: "var(--font-heading), Arial, Helvetica, sans-serif",
                    paintOrder: "stroke",
                    stroke: "rgba(6,18,36,0.45)",
                    strokeWidth: 1.1,
                  }}
                >
                  {facet.lines[1]}
                </text>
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
          className="relative h-auto w-full drop-shadow-[0_6px_18px_rgba(8,24,48,0.35)]"
          priority
        />
      </Link>
    </div>
  );
}
