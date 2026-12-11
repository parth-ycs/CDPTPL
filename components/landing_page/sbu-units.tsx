"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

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

const HEX_FILL = "#204890";

const DESKTOP = geometry(340, 208, 6.5, 8);
const MOBILE = geometry(168, 102, 3.5, 6);

const SBU_BACKGROUNDS: Record<string, string> = {
  "process-equipment-separation": "/images/solutions/sbu1/hero/image.png",
  "process-plants-and-epc": "/images/solutions/sbu2/hero/image.png",
  "green-process-technologies": "/images/solutions/sbu3/hero/image.png",
  "membranes-and-advanced-separation": "/images/solutions/sbu4/hero/image.png",
  "hydrogen-and-new-energy": "/images/solutions/sbu5/hero/image.png",
  "water-and-wastewater-treatment": "/images/solutions/sbu6/hero/image.png",
};

function backgroundOf(unit: SBUListItem) {
  return unit.image || SBU_BACKGROUNDS[unit.slug] || "/images/landing-page/Industry.jpeg";
}

/** Clockwise from the top-left edge, matching the brand diagram. */
const FACETS: Array<{ slug: string; lines: [string, string]; rotate: number }> = [
  { slug: "process-equipment-separation", lines: ["Process Equipment", "& Separation"], rotate: -30 },
  { slug: "process-plants-and-epc", lines: ["Process Plants", "& EPC"], rotate: 30 },
  { slug: "green-process-technologies", lines: ["Green Process", "Technologies"], rotate: -90 },
  { slug: "membranes-and-advanced-separation", lines: ["Membranes &", "Advanced Separation"], rotate: -30 },
  { slug: "hydrogen-and-new-energy", lines: ["Hydrogen &", "New Energy"], rotate: 30 },
  { slug: "water-and-wastewater-treatment", lines: ["Water &", "Wastewater"], rotate: 90 },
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
      className="relative isolate overflow-hidden bg-[#eef4fb] text-[#102c59]"
    >
      <SbuBackdrop units={units} activeSlug={activeUnit.slug} />
      <MoleculeField />

      <Container className="relative z-10 py-14 md:py-20 lg:py-24">
        <h2
          id="sbu-heading"
          className="section-heading mb-8 text-left text-[clamp(1.85rem,3.2vw,3.25rem)] sm:mb-10 lg:mb-12"
        >
          Strategic <span className="text-brand-blue">Business Units</span>
        </h2>

        <div
          className="flex flex-col items-center gap-8"
          onMouseLeave={() => setPaused(false)}
        >
          <div className="relative hidden w-full max-w-[500px] lg:block">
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
          <div className="relative w-[min(76vw,280px)] lg:hidden">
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
                    className={`flex h-full items-center rounded-lg border px-3 py-2.5 text-xs font-semibold leading-snug transition duration-500 ${
                      on
                        ? "scale-[1.05] border-brand-blue bg-white text-[#102c59] shadow-md"
                        : "scale-100 border-slate-200 bg-white/70 text-[#102c59]/70"
                    }`}
                    style={{ borderLeftWidth: 4, borderLeftColor: HEX_FILL }}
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

function SbuBackdrop({
  units,
  activeSlug,
}: {
  units: SBUListItem[];
  activeSlug: string;
}) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <Image
        src="/images/landing-page/Industry.jpeg"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-[80%_center] opacity-15"
      />
      {units.map((unit) => {
        const on = unit.slug === activeSlug;
        return (
          <div
            key={unit.slug}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-[1100ms] ease-out ${
              on ? "opacity-100" : "opacity-0"
            }`}
          >
            <Image
              src={backgroundOf(unit)}
              alt=""
              fill
              sizes="100vw"
              className={`sbu-kenburns object-cover object-[80%_center] ${on ? "sbu-kenburns-run" : ""}`}
            />
          </div>
        );
      })}

      <div className="sbu-orb sbu-orb-a" />
      <div className="sbu-orb sbu-orb-b" />
      <div className="sbu-orb sbu-orb-c" />
      <div className="sbu-sheen" />
      <div className="absolute inset-0 bg-white/12" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0.62) 18%, rgba(238,244,251,0.32) 40%, rgba(255,255,255,0.1) 62%, transparent 82%)",
        }}
      />
      {/* Brighten from hex vertical center toward the right edge */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, transparent 42%, rgba(255,255,255,0.22) 58%, rgba(255,255,255,0.42) 74%, rgba(255,255,255,0.58) 100%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(1200px 420px at 78% 42%, rgba(18,83,155,0.04), transparent 58%), radial-gradient(80% 70% at 50% 100%, rgba(255,255,255,0.28), transparent 70%)",
        }}
      />
      <div className="sbu-grain" />
      <style>{`
        .sbu-kenburns {
          opacity: 0.62;
          transform: scale(1.06);
          filter: saturate(0.9) contrast(0.98) brightness(1.26);
        }
        .sbu-kenburns-run {
          animation: sbuKenBurns 9s ease-in-out infinite alternate;
        }
        @keyframes sbuKenBurns {
          from { transform: scale(1.06) translate3d(0, 0, 0); }
          to { transform: scale(1.14) translate3d(-1.6%, -1%, 0); }
        }
        .sbu-orb {
          position: absolute;
          border-radius: 999px;
          filter: blur(48px);
        }
        .sbu-orb-a {
          right: 6%;
          top: 8%;
          width: 340px;
          height: 340px;
          background: rgba(201, 224, 255, 0.55);
          animation: sbuOrbA 16s ease-in-out infinite;
        }
        .sbu-orb-b {
          right: 22%;
          bottom: 6%;
          width: 280px;
          height: 280px;
          background: rgba(255, 255, 255, 0.7);
          animation: sbuOrbB 18s ease-in-out infinite;
        }
        .sbu-orb-c {
          left: 38%;
          top: 18%;
          width: 180px;
          height: 180px;
          background: rgba(18, 83, 155, 0.08);
          animation: sbuOrbA 22s ease-in-out infinite reverse;
        }
        @keyframes sbuOrbA {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(-40px, 28px, 0) scale(1.12); }
        }
        @keyframes sbuOrbB {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(36px, -24px, 0) scale(1.08); }
        }
        .sbu-sheen {
          position: absolute;
          inset: 0;
          background: linear-gradient(115deg, transparent 42%, rgba(255,255,255,0.22) 50%, transparent 58%);
          background-size: 220% 100%;
          animation: sbuSheen 11s ease-in-out infinite;
        }
        @keyframes sbuSheen {
          0%, 100% { background-position: 120% 0; opacity: 0.15; }
          50% { background-position: -20% 0; opacity: 0.4; }
        }
        .sbu-grain {
          position: absolute;
          inset: 0;
          opacity: 0.045;
          mix-blend-mode: multiply;
          background-image: radial-gradient(#102c59 0.6px, transparent 0.6px);
          background-size: 3px 3px;
        }
        @media (prefers-reduced-motion: reduce) {
          .sbu-kenburns-run, .sbu-orb-a, .sbu-orb-b, .sbu-orb-c, .sbu-sheen {
            animation: none !important;
          }
        }
      `}</style>
    </div>
  );
}

const DRIFTING_MOLECULES = [
  { left: "4%", top: "22%", size: 78, delay: "0s", duration: "14s", x: 70, y: -18, opacity: 0.78 },
  { left: "22%", top: "18%", size: 52, delay: "-3s", duration: "12s", x: -54, y: 36, opacity: 0.58 },
  { left: "14%", top: "58%", size: 96, delay: "-6s", duration: "16s", x: 46, y: -36, opacity: 0.7 },
  { left: "34%", top: "42%", size: 44, delay: "-2s", duration: "11s", x: -40, y: -20, opacity: 0.5 },
  { left: "8%", top: "78%", size: 60, delay: "-8s", duration: "15s", x: 58, y: -24, opacity: 0.62 },
  { left: "40%", top: "70%", size: 70, delay: "-4s", duration: "13s", x: -62, y: -40, opacity: 0.46 },
  { left: "28%", top: "84%", size: 40, delay: "-9s", duration: "12s", x: 36, y: -28, opacity: 0.52 },
] as const;

function MoleculeField() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 top-[8.75rem] z-[1] w-[72%] overflow-hidden lg:top-[11rem]"
      style={{
        maskImage:
          "linear-gradient(90deg, #000 0%, #000 30%, rgba(0,0,0,0.65) 58%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(90deg, #000 0%, #000 30%, rgba(0,0,0,0.65) 58%, transparent 100%)",
      }}
    >
      {DRIFTING_MOLECULES.map((molecule, index) => (
        <div
          key={`molecule-${index}`}
          className="sbu-molecule absolute"
          style={{
            left: molecule.left,
            top: molecule.top,
            width: molecule.size,
            height: molecule.size,
            opacity: molecule.opacity,
            animation: `sbuDrift${index} ${molecule.duration} ease-in-out ${molecule.delay} infinite`,
          }}
        >
          <MoleculeGlyph accent={index % 3 === 0} />
        </div>
      ))}
      <style>{`
        ${DRIFTING_MOLECULES.map(
          (molecule, index) => `
            @keyframes sbuDrift${index} {
              0% { transform: translate3d(0, 0, 0); }
              50% { transform: translate3d(${molecule.x}px, ${molecule.y}px, 0); }
              100% { transform: translate3d(0, 0, 0); }
            }
          `,
        ).join("")}
        @keyframes sbuMoleculeSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .sbu-molecule svg {
          animation: sbuMoleculeSpin 22s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .sbu-molecule, .sbu-molecule svg { animation: none !important; }
        }
      `}</style>
    </div>
  );
}

function MoleculeGlyph({ accent }: { accent: boolean }) {
  return (
    <svg viewBox="-28 -28 56 56" className="h-full w-full" aria-hidden="true">
      <line x1="0" y1="0" x2="-16" y2="-8" stroke="#8eb6e8" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="0" y1="0" x2="14" y2="-10" stroke="#8eb6e8" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="0" y1="0" x2="6" y2="16" stroke="#8eb6e8" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="0" cy="0" r="6.2" fill="#12539b" />
      <circle cx="-16" cy="-8" r="4.4" fill="#4f95e3" />
      <circle cx="14" cy="-10" r="3.6" fill={accent ? "#ed1c24" : "#9ec4f5"} />
      <circle cx="6" cy="16" r="4.1" fill="#d7e8ff" />
    </svg>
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
  const logoWidth = ((Math.sqrt(3) * g.rIn * 0.58) / g.vw) * 100;
  const facets = FACETS.map((facet, index) => ({ facet, index })).sort((a, b) => {
    const aOn = a.facet.slug === activeSlug ? 1 : 0;
    const bOn = b.facet.slug === activeSlug ? 1 : 0;
    return aOn - bOn;
  });

  return (
    <div className="relative mx-auto w-full" style={{ aspectRatio: `${g.vw} / ${g.vh}` }}>
      <svg
        viewBox={`0 0 ${g.vw} ${g.vh}`}
        className="absolute inset-0 h-full w-full overflow-visible"
        role="img"
        aria-label="Chemdist strategic business units"
      >
        {facets.map(({ facet, index }) => {
          const unit = units.find((item) => item.slug === facet.slug);
          if (!unit) return null;
          const [x, y] = segmentCenter(g, index);
          const on = unit.slug === activeSlug;
          const fontSize = (g.rOut > 250 ? 22 : 13.5) * (on ? 1.08 : 0.94);
          const [startAngle, endAngle] = EDGE_ANGLES[index];
          const mid = (startAngle + endAngle) / 2;
          const stroke = g.rOut > 250 ? 5 : 3.2;

          return (
            <g
              key={unit.slug}
              style={{
                transformBox: "view-box",
                transformOrigin: `${(x / g.vw) * 100}% ${(y / g.vh) * 100}%`,
                transform: `rotate(${mid}deg) scale(${on ? 1.22 : 0.88}, ${on ? 1.06 : 0.94}) rotate(${-mid}deg)`,
                filter: on ? "drop-shadow(0 10px 18px rgba(7, 26, 49, 0.34)) brightness(1.14)" : "none",
                transition: "transform 550ms cubic-bezier(0.22, 1, 0.36, 1), filter 550ms ease",
              }}
            >
              <path
                d={segmentPath(g, index)}
                fill={HEX_FILL}
                stroke={on ? "rgba(255,255,255,0.92)" : "transparent"}
                strokeWidth={on ? stroke : 0}
                className="cursor-pointer"
                style={{ transition: "fill 550ms ease, stroke 550ms ease, stroke-width 550ms ease" }}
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
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#ffffff"
                  y={-fontSize * 0.62}
                  style={{
                    fontSize,
                    fontWeight: on ? 800 : 650,
                    fontFamily: "var(--font-heading), Arial, Helvetica, sans-serif",
                  }}
                >
                  {facet.lines[0]}
                </text>
                <text
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#ffffff"
                  y={fontSize * 0.62}
                  style={{
                    fontSize,
                    fontWeight: on ? 800 : 650,
                    fontFamily: "var(--font-heading), Arial, Helvetica, sans-serif",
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
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${logoWidth}%` }}
      >
        <Image
          src="/images/logo-mark.png"
          alt="Chemdist"
          width={654}
          height={540}
          className="h-auto w-full"
          priority
        />
      </Link>
    </div>
  );
}
