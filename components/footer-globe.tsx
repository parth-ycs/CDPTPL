"use client";

import { useEffect, useRef } from "react";

const SRC = "/videos/footer-globe-ship-4k.mp4";
/** Start crossfade this many seconds before the clip ends. */
const CROSSFADE_LEAD = 1.15;

/**
 * High-res looping globe+ship. Two videos crossfade so the restart
 * never hard-cuts / fills — continuous motion.
 */
export default function FooterGlobe() {
  const aRef = useRef<HTMLVideoElement>(null);
  const bRef = useRef<HTMLVideoElement>(null);
  const activeRef = useRef<"a" | "b">("a");
  const fadingRef = useRef(false);

  useEffect(() => {
    const a = aRef.current;
    const b = bRef.current;
    if (!a || !b) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const show = (el: HTMLVideoElement, opacity: number) => {
      el.style.opacity = String(opacity);
    };

    const playSafe = (el: HTMLVideoElement) => {
      void el.play().catch(() => {});
    };

    // Single-video native loop if user prefers reduced motion
    if (reduceMotion) {
      a.loop = true;
      show(a, 1);
      show(b, 0);
      playSafe(a);
      return;
    }

    show(a, 1);
    show(b, 0);
    a.loop = false;
    b.loop = false;
    playSafe(a);

    const onTimeUpdate = () => {
      if (fadingRef.current) return;
      const active = activeRef.current === "a" ? a : b;
      const next = activeRef.current === "a" ? b : a;
      if (!active.duration || !Number.isFinite(active.duration)) return;

      const remaining = active.duration - active.currentTime;
      if (remaining > CROSSFADE_LEAD) return;

      fadingRef.current = true;
      next.currentTime = 0;
      playSafe(next);
      show(next, 1);
      show(active, 0);

      // After fade window, swap roles and pause the hidden one
      window.setTimeout(() => {
        active.pause();
        active.currentTime = 0;
        activeRef.current = activeRef.current === "a" ? "b" : "a";
        fadingRef.current = false;
      }, Math.round(CROSSFADE_LEAD * 1000));
    };

    a.addEventListener("timeupdate", onTimeUpdate);
    b.addEventListener("timeupdate", onTimeUpdate);

    return () => {
      a.removeEventListener("timeupdate", onTimeUpdate);
      b.removeEventListener("timeupdate", onTimeUpdate);
    };
  }, []);

  // Shift up slightly so bow + wake aren't clipped by the bottom edge
  const videoClass =
    "absolute left-1/2 top-1/2 h-[118%] w-auto min-w-full max-w-none object-cover transition-opacity duration-[1100ms] ease-linear";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none"
    >
      <video
        ref={aRef}
        className={videoClass}
        src={SRC}
        poster="/images/footer/globe-ref-wide-1080.jpg"
        muted
        playsInline
        preload="auto"
        style={{ opacity: 1, translate: "-50% -48%" }}
      />
      <video
        ref={bRef}
        className={videoClass}
        src={SRC}
        muted
        playsInline
        preload="auto"
        style={{ opacity: 0, translate: "-50% -48%" }}
      />

      {/* Stronger wash so upper footer text stays readable */}
      <div className="absolute inset-0 bg-[#041326]/62" />
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(4,19,38,0.78)_0%,rgba(4,19,38,0.45)_28%,rgba(4,19,38,0.22)_55%,rgba(4,19,38,0.3)_100%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_68%,transparent_18%,rgba(4,19,38,0.25)_70%)]" />
    </div>
  );
}
