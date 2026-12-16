"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { geoArea, geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { FeatureCollection, Geometry } from "geojson";
import type { GeometryCollection, Topology } from "topojson-specification";

import worldData from "@/data/world-50m-india.json";

type CountryId = "SA" | "TR" | "IN";

type GalleryLayout = "quad" | "stack" | "pair";

type CountryProject = {
  id: CountryId;
  label: string;
  title: string;
  plant: string;
  capacity: string;
  years: string;
  summary: string;
  scope: string[];
  image: string;
  imageAlt: string;
  gallery: { src: string; alt: string }[];
  layout: GalleryLayout;
  pin: [number, number];
};

const PROJECTS: CountryProject[] = [
  {
    id: "SA",
    label: "KSA",
    title: "NALCO Saudi Company Limited, Dammam",
    plant: "Reactor Engineering Project",
    capacity: "20 KLPD",
    years: "Awarded 2024 · Under execution",
    summary:
      "Engineering, fabrication, and supply of the reactor, utilities, piping, and electrical and instrumentation systems, with erection and supervision during commissioning.",
    scope: ["Engineering", "Procurement", "Fabrication", "Construction", "Commissioning"],
    image: "/images/landing-page/featured-projects/nalco-map.jpg",
    imageAlt: "NALCO reactor vessels during installation in Dammam",
    layout: "quad",
    gallery: [
      { src: "/images/landing-page/featured-projects/nalco-1.jpg", alt: "Reactor vessel lift at the NALCO Dammam site" },
      { src: "/images/landing-page/featured-projects/nalco-2.jpg", alt: "Vessel being lifted onto the NALCO structure" },
      { src: "/images/landing-page/featured-projects/nalco-3.jpg", alt: "Wrapped NALCO reactor vessels on site" },
      { src: "/images/landing-page/featured-projects/nalco-4.jpg", alt: "Installed NALCO reactor vessels" },
    ],
    pin: [49.973, 26.251],
  },
  {
    id: "TR",
    label: "Turkey",
    title: "TACO Chemicals, Turkey",
    plant: "Ethyl Acetate Plant",
    capacity: "100 KLPD",
    years: "Awarded 2017 · Completed 2018",
    summary:
      "Ethyl acetate plant executed on an EPC basis. The plant achieved an ethyl acetate purity of 99.95%.",
    scope: [
      "Detailed engineering",
      "Procurement",
      "Fabrication",
      "Supply",
      "Commissioning",
      "Project management",
      "Site supervision",
    ],
    image: "/images/landing-page/featured-projects/taco-map.jpg",
    imageAlt: "TACO Chemicals ethyl acetate plant in Turkey",
    layout: "stack",
    gallery: [
      { src: "/images/landing-page/featured-projects/taco-map.jpg", alt: "TACO Chemicals storage tanks and columns" },
      { src: "/images/landing-page/featured-projects/taco-pipes.jpg", alt: "TACO Chemicals process piping and column" },
    ],
    pin: [34.66, 36.81],
  },
  {
    id: "IN",
    label: "India",
    title: "Atul Ltd., Gujarat",
    plant: "Single Effect Evaporation System",
    capacity: "200 L per batch",
    years: "Awarded 2022 · Completed 2023",
    summary:
      "Single effect evaporator with natural circulation and condenser assembly, supplied as an SS-304 skid and commissioned on site.",
    scope: ["Engineering", "Procurement", "Fabrication", "Construction", "Commissioning"],
    image: "/images/landing-page/featured-projects/atul-map.jpg",
    imageAlt: "Atul single effect evaporation skid in Gujarat",
    layout: "pair",
    gallery: [
      { src: "/images/landing-page/featured-projects/atul-photo.jpg", alt: "Atul single effect evaporation skid" },
      { src: "/images/landing-page/featured-projects/atul-model.jpg", alt: "3D model of the Atul evaporation system" },
    ],
    pin: [72.94, 20.54],
  },
];

const MAP_W = 1000;
const MAP_H = 620;
const VIEW_Y = -60;
const VIEW_H = MAP_H + 120;

const topology = worldData as unknown as Topology<{
  countries: GeometryCollection;
}>;
const countries = feature(
  topology,
  topology.objects.countries,
) as FeatureCollection<Geometry>;

const featuredCountries = {
  type: "FeatureCollection" as const,
  features: countries.features.filter((shape) => {
    const id = shape.id == null ? "" : String(shape.id);
    return id === "SA" || id === "TR" || id === "IN";
  }),
};

const projection = geoMercator();
projection.fitExtent(
  [
    [290, 8],
    [985, 612],
  ],
  featuredCountries,
);

const pathOf = geoPath(projection).digits(1);

function mainlandOf(shape: (typeof countries.features)[number]) {
  const geometry = shape.geometry;
  if (!geometry || geometry.type === "Polygon") return geometry;
  if (geometry.type !== "MultiPolygon") return geometry;

  let best = geometry.coordinates[0];
  let bestArea = -1;
  for (const polygon of geometry.coordinates) {
    const area = geoArea({ type: "Polygon", coordinates: polygon });
    if (area > bestArea) {
      bestArea = area;
      best = polygon;
    }
  }

  return { type: "Polygon" as const, coordinates: best };
}

function photoFrame(bounds: [[number, number], [number, number]]) {
  return {
    x: bounds[0][0],
    y: bounds[0][1],
    width: bounds[1][0] - bounds[0][0],
    height: bounds[1][1] - bounds[0][1],
  };
}

const countryFrames = new Map<CountryId, ReturnType<typeof photoFrame>>(
  PROJECTS.map((project) => {
    const shape = countries.features.find((item) => String(item.id) === project.id);
    const geometry = shape ? mainlandOf(shape) : null;
    const bounds = geometry
      ? (pathOf.bounds(geometry) as [[number, number], [number, number]])
      : ([
          [MAP_W / 2 - 80, MAP_H / 2 - 60],
          [MAP_W / 2 + 80, MAP_H / 2 + 60],
        ] as [[number, number], [number, number]]);
    return [project.id, photoFrame(bounds)];
  }),
);

function countryCenter(id: CountryId): [number, number] {
  const shape = countries.features.find((item) => String(item.id) === id);
  const geometry = shape ? mainlandOf(shape) : null;
  const frame = countryFrames.get(id);
  const fallback: [number, number] = frame
    ? [frame.x + frame.width / 2, frame.y + frame.height / 2]
    : [MAP_W / 2, MAP_H / 2];
  if (!geometry) return fallback;

  const [x, y] = pathOf.centroid(geometry);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return fallback;
  return [x, y];
}

const countryCenters = new Map<CountryId, [number, number]>(
  PROJECTS.map((project) => [project.id, countryCenter(project.id)]),
);

const countryPaths = countries.features
  .map((shape) => ({
    id: shape.id == null ? "" : String(shape.id),
    d: pathOf(shape) ?? "",
  }))
  .filter((shape) => shape.d)
  .sort((a, b) => {
    const rank = (id: string) => (id === "SA" || id === "TR" || id === "IN" ? 1 : 0);
    return rank(a.id) - rank(b.id);
  });

function isCountryId(id: string): id is CountryId {
  return id === "SA" || id === "TR" || id === "IN";
}

function pointerInBox(box: DOMRect | undefined, x: number, y: number) {
  if (!box) return false;
  return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
}

function ProjectModal({
  project,
  open,
  onClose,
  onPointerOutside,
  onPointerInside,
}: {
  project: CountryProject;
  open: boolean;
  onClose: () => void;
  onPointerOutside: () => void;
  onPointerInside: () => void;
}) {
  const [entered, setEntered] = useState(false);
  const [slide, setSlide] = useState(0);
  const [longitude, latitude] = project.pin;
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setEntered(open));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    setSlide(0);
  }, [project.id]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Close as soon as the pointer leaves the modal card itself.
  useEffect(() => {
    if (!open) return;

    function isOverModal(x: number, y: number) {
      return pointerInBox(dialogRef.current?.getBoundingClientRect(), x, y);
    }

    function onMove(event: PointerEvent) {
      if (isOverModal(event.clientX, event.clientY)) onPointerInside();
      else onPointerOutside();
    }

    function onLeave(event: PointerEvent) {
      if (!event.relatedTarget) onPointerOutside();
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerout", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerout", onLeave);
    };
  }, [open, onPointerInside, onPointerOutside]);

  const shown = open && entered;
  const photoCount = project.gallery.length;
  const photoIndex = photoCount === 0 ? 0 : slide % photoCount;
  const photo = project.gallery[photoIndex];
  const [award, completion] = project.years.split(" · ");
  const awardYear = award.replace(/^Awarded\s+/, "");
  const completionYear = (completion ?? "").replace(/^Completed\s+/, "");

  return createPortal(
    <div
      className={`pointer-events-none fixed inset-0 z-50 flex items-center justify-center px-4 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] xl:pl-[22rem] xl:pr-[7rem] ${
        shown ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="absolute inset-0 bg-[#071a31]/20" />
      <div
        ref={dialogRef}
        id="featured-project-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="featured-project-title"
        onPointerEnter={onPointerInside}
        onClick={(event) => event.stopPropagation()}
        className={`pointer-events-auto relative grid max-h-[72vh] w-full max-w-[860px] overflow-y-auto rounded-2xl bg-brand-blue text-white shadow-[0_18px_40px_rgba(4,16,32,0.32)] transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform lg:grid-cols-2 lg:overflow-hidden ${
          shown ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-[0.98] opacity-0"
        }`}
      >
        <div className="flex flex-col px-6 py-5 sm:px-7 sm:py-6">
          <h2
            id="featured-project-title"
            className="font-heading text-[1.35rem] font-bold leading-[1.12] tracking-tight"
          >
            {project.title}
          </h2>
          <div className="mt-3 h-px bg-white/80" />
          <dl className="mt-3 space-y-2 text-[13px] leading-5">
            <div>
              <dt className="text-white/75">Plant</dt>
              <dd className="font-medium">{project.plant}</dd>
            </div>
            <div>
              <dt className="text-white/75">Capacity</dt>
              <dd className="font-semibold">{project.capacity}</dd>
            </div>
            <div>
              <dt className="text-white/75">Project description</dt>
              <dd className="text-white/95">{project.summary}</dd>
            </div>
            <div>
              <dt className="text-white/75">Scope</dt>
              <dd>
                <ul className="mt-1 space-y-0.5">
                  {project.scope.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span aria-hidden="true">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className="text-white/75">Year of award</dt>
              <dd className="font-medium">{awardYear}</dd>
            </div>
            {completionYear ? (
              <div>
                <dt className="text-white/75">Year of completion</dt>
                <dd className="font-medium">{completionYear}</dd>
              </div>
            ) : null}
          </dl>
          <p className="mt-auto pt-3 text-[11px] leading-4">
            {formatDms(latitude, "N", "S")}
            <br />
            {formatDms(longitude, "E", "W")}
          </p>
        </div>

        <div className="relative min-h-[260px] overflow-hidden lg:min-h-full">
          {photo ? (
            <Image key={photo.src} src={photo.src} alt={photo.alt} fill sizes="430px" className="object-cover" />
          ) : null}
          {photoCount > 1 ? (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() => setSlide((current) => (current - 1 + photoCount) % photoCount)}
                className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#071a31]/55 text-lg leading-none text-white transition hover:bg-[#071a31]/80"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setSlide((current) => (current + 1) % photoCount)}
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#071a31]/55 text-lg leading-none text-white transition hover:bg-[#071a31]/80"
              >
                ›
              </button>
              <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
                {project.gallery.map((item, index) => (
                  <button
                    key={item.src}
                    type="button"
                    aria-label={`Show photo ${index + 1}`}
                    onClick={() => setSlide(index)}
                    className={`h-1.5 w-1.5 rounded-full ${index === photoIndex ? "bg-white" : "bg-white/45"}`}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close project"
          className="absolute right-2.5 top-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-[#071a31]/55 text-sm text-white/90 transition hover:bg-[#071a31]/80"
        >
          <span aria-hidden="true" className="leading-none">
            ×
          </span>
        </button>
      </div>
    </div>,
    document.body,
  );
}

function formatDms(value: number, positive: string, negative: string) {
  const hemisphere = value >= 0 ? positive : negative;
  const absolute = Math.abs(value);
  const degrees = Math.floor(absolute);
  const minutesFloat = (absolute - degrees) * 60;
  const minutes = Math.floor(minutesFloat);
  const seconds = ((minutesFloat - minutes) * 60).toFixed(3);
  return `${hemisphere} ${degrees}° ${String(minutes).padStart(2, "0")}' ${seconds}"`;
}

export default function FeaturedCountryProjects() {
  const [activeId, setActiveId] = useState<CountryId>("SA");
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const active = PROJECTS.find((project) => project.id === activeId) ?? PROJECTS[0];
  const sectionRef = useRef<HTMLElement>(null);

  const closeTimer = useRef<number | null>(null);
  const blockOpen = useRef(false);

  const cancelClose = useCallback(() => {
    if (closeTimer.current === null) return;
    window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  }, []);

  const scheduleClose = useCallback(() => {
    if (closeTimer.current !== null) return;
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      setOpen(false);
    }, 140);
  }, []);

  function showProject(id: CountryId) {
    if (blockOpen.current) return;
    cancelClose();
    setActiveId(id);
    setMounted(true);
    setOpen(true);
  }

  const closeModal = useCallback(() => {
    cancelClose();
    setOpen(false);
  }, [cancelClose]);

  useEffect(() => {
    if (open || !mounted) return;
    const timer = window.setTimeout(() => setMounted(false), 420);
    return () => window.clearTimeout(timer);
  }, [open, mounted]);

  useEffect(() => {
    if (!open) return;
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.45) closeModal();
      },
      { threshold: [0, 0.25, 0.45, 0.7] },
    );
    observer.observe(section);

    function onScroll() {
      const box = section.getBoundingClientRect();
      if (box.bottom < 90 || box.top > window.innerHeight - 90) closeModal();
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    function onPointerDown(event: PointerEvent) {
      const target = event.target;
      const dialog = document.getElementById("featured-project-dialog");
      if (target instanceof Node && dialog?.contains(target)) return;
      blockOpen.current = true;
      window.setTimeout(() => {
        blockOpen.current = false;
      }, 250);
      closeModal();
    }

    document.addEventListener("pointerdown", onPointerDown, true);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [open, closeModal]);
  const frame = countryFrames.get(active.id) ?? {
    x: MAP_W / 2 - 90,
    y: MAP_H / 2 - 70,
    width: 180,
    height: 140,
  };
  const activePath = countryPaths.find((shape) => shape.id === active.id)?.d ?? "";
  const [longitude, latitude] = active.pin;

  return (
    <section
      ref={sectionRef}
      id="our-projects"
      aria-labelledby="featured-projects-heading"
      className="landing-section relative overflow-hidden bg-brand-deep text-white"
      onMouseLeave={scheduleClose}
    >
      <p className="pointer-events-none absolute right-[clamp(1.25rem,5vw,4rem)] top-[clamp(1.25rem,3vw,2.25rem)] z-10 text-right font-mono text-[10px] leading-4 tracking-wide text-brand-light/70">
        {formatDms(latitude, "N", "S")}
        <br />
        {formatDms(longitude, "E", "W")}
      </p>

      <div className="landing-gutter grid min-h-[min(68vh,720px)] w-full items-stretch gap-6 lg:grid-cols-[340px_minmax(0,1fr)_150px]">
        <div className="relative z-10 flex max-w-[340px] flex-col justify-center">
          <p
            id="featured-projects-heading"
            className="mb-3 text-[10px] font-medium uppercase tracking-[0.22em] text-brand-light/70"
          >
            Our Projects
          </p>
          <h2 className="font-heading text-[clamp(2.1rem,3vw,2.8rem)] font-bold leading-[0.98] tracking-tight">
            {active.title}
          </h2>
          <p className="mt-5 text-sm leading-6 text-brand-light/85">
            {active.plant}
            <span className="text-brand-light/45"> · </span>
            {active.capacity}
          </p>
          <p className="mt-2 text-sm text-white/90">{active.years}</p>
        </div>

        <div className="relative h-[460px] sm:h-[540px] lg:h-auto">
          <svg
            viewBox={`0 ${VIEW_Y} ${MAP_W} ${VIEW_H}`}
            preserveAspectRatio="xMidYMid meet"
            className="absolute inset-0 h-full w-full"
            role="img"
            aria-label="Projects in KSA, Turkey, and India"
          >
            <defs>
              <linearGradient
                id="map-fade-x"
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2={MAP_W}
                y1="0"
                y2="0"
              >
                <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                <stop offset="16%" stopColor="#fff" stopOpacity="1" />
                <stop offset="97%" stopColor="#fff" stopOpacity="1" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id="map-fade-y"
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2="0"
                y1={VIEW_Y}
                y2={VIEW_Y + VIEW_H}
              >
                <stop offset="0%" stopColor="#fff" stopOpacity="0" />
                <stop offset="8%" stopColor="#fff" stopOpacity="0.18" />
                <stop offset="22%" stopColor="#fff" stopOpacity="1" />
                <stop offset="76%" stopColor="#fff" stopOpacity="1" />
                <stop offset="92%" stopColor="#fff" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <mask
                id="map-fade-x-mask"
                maskUnits="userSpaceOnUse"
                x="0"
                y={VIEW_Y}
                width={MAP_W}
                height={VIEW_H}
              >
                <rect y={VIEW_Y} width={MAP_W} height={VIEW_H} fill="url(#map-fade-x)" />
              </mask>
              <mask
                id="map-edge-fade"
                maskUnits="userSpaceOnUse"
                x="0"
                y={VIEW_Y}
                width={MAP_W}
                height={VIEW_H}
              >
                <rect
                  y={VIEW_Y}
                  width={MAP_W}
                  height={VIEW_H}
                  fill="url(#map-fade-y)"
                  mask="url(#map-fade-x-mask)"
                />
              </mask>
            </defs>
            <g mask="url(#map-edge-fade)">
            {countryPaths.map((shape) => {
              const featured = shape.id === "SA" || shape.id === "TR" || shape.id === "IN";
              return (
                <path
                  key={shape.id}
                  d={shape.d}
                  fill="transparent"
                  stroke="rgba(255,255,255,0.82)"
                  strokeWidth={featured ? 1.15 : 0.7}
                  strokeLinejoin="round"
                  className={featured ? "cursor-pointer" : undefined}
                  onMouseEnter={() => {
                    if (isCountryId(shape.id)) showProject(shape.id);
                  }}
                  onClick={() => {
                    if (isCountryId(shape.id)) showProject(shape.id);
                  }}
                />
              );
            })}
            </g>
            {PROJECTS.map((project) => {
              const [x, y] = countryCenters.get(project.id) ?? [MAP_W / 2, MAP_H / 2];
              const on = project.id === active.id;
              return (
                <g
                  key={project.id}
                  className="cursor-pointer"
                  onMouseEnter={() => showProject(project.id)}
                  onClick={() => showProject(project.id)}
                >
                  {on ? (
                    <>
                      <circle cx={x} cy={y} r="24" fill="#ed1c24" />
                      <path
                        d={`M${x} ${y - 9}v18M${x - 9} ${y}h18`}
                        stroke="#fff"
                        strokeWidth="1.8"
                      />
                    </>
                  ) : (
                    <>
                      <circle cx={x} cy={y} r="16" fill="#ed1c24" fillOpacity="0.22" />
                      <circle cx={x} cy={y} r="7" fill="#ed1c24" />
                    </>
                  )}
                </g>
              );
            })}
          </svg>

          <svg
            viewBox={`0 ${VIEW_Y} ${MAP_W} ${VIEW_H}`}
            preserveAspectRatio="xMidYMid meet"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <clipPath id="featured-country-clip">
                <path d={activePath} />
              </clipPath>
            </defs>
            <image
              href={active.image}
              x={frame.x}
              y={frame.y}
              width={frame.width}
              height={frame.height}
              clipPath="url(#featured-country-clip)"
              preserveAspectRatio="xMidYMid slice"
            />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col items-end justify-center text-right lg:pr-5">
          <p className="mb-5 text-[10px] font-medium uppercase tracking-[0.22em] text-brand-light/70">
            Choose zone
          </p>
          <ul className="space-y-3">
            {PROJECTS.map((project) => {
              const on = project.id === active.id;
              return (
                <li key={project.id}>
                  <button
                    type="button"
                    onMouseEnter={() => showProject(project.id)}
                    onClick={() => showProject(project.id)}
                    className={`cursor-pointer text-[1.35rem] font-medium leading-none transition-colors ${
                      on ? "text-white" : "text-brand-light/70 hover:text-white"
                    }`}
                    aria-pressed={on}
                  >
                    {project.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {mounted ? (
        <ProjectModal
          project={active}
          open={open}
          onClose={closeModal}
          onPointerOutside={scheduleClose}
          onPointerInside={cancelClose}
        />
      ) : null}
    </section>
  );
}
