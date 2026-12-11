"use client";

import { useEffect, useRef } from "react";

import Image from "next/image";

const HERO_VIDEO = "/videos/CD WEBSITE VIDEO new.mp4";
/** Last beat of the hero video — the space-Earth network shot. */
const EARTH_START = 13.9;

/**
 * Same moving Earth as the hero video ending, behind the footer columns.
 * Small ChemDist ship sits in the center of the globe.
 */
export default function FooterGlobe() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const loopEarth = () => {
      if (video.currentTime >= video.duration - 0.08 || video.ended) {
        video.currentTime = EARTH_START;
        void video.play().catch(() => {});
      }
    };

    const startEarth = () => {
      if (video.currentTime < EARTH_START) {
        video.currentTime = EARTH_START;
      }
      void video.play().catch(() => {});
    };

    video.addEventListener("timeupdate", loopEarth);
    video.addEventListener("ended", loopEarth);
    if (video.readyState >= 2) startEarth();
    else video.addEventListener("loadeddata", startEarth, { once: true });

    return () => {
      video.removeEventListener("timeupdate", loopEarth);
      video.removeEventListener("ended", loopEarth);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden select-none"
    >
      <video
        ref={videoRef}
        className="absolute inset-0 h-full w-full object-cover object-[50%_62%]"
        src={HERO_VIDEO}
        poster="/images/footer/earth-hero-end.jpg"
        muted
        playsInline
        preload="auto"
      />

      {/* Keep column text readable over space / sun */}
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(4,19,38,0.82)_0%,rgba(4,19,38,0.45)_28%,rgba(4,19,38,0.18)_52%,rgba(4,19,38,0.28)_100%)]" />

      {/* Small ChemDist ship — center of the Earth */}
      <div
        className="footer-ship-bob absolute left-1/2 top-[58%] z-10 w-[132px] sm:w-[150px] lg:w-[168px]"
        style={{ translate: "-50% 0" }}
      >
        <Image
          src="/images/footer/ship.png"
          alt=""
          width={168}
          height={44}
          className="h-auto w-full object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.55)]"
        />
      </div>

      <style>{`
        .footer-ship-bob {
          animation: footerShipBob 3.4s ease-in-out infinite;
        }
        @keyframes footerShipBob {
          0%, 100% { transform: translate3d(0, 0, 0); }
          50% { transform: translate3d(0, 4px, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .footer-ship-bob { animation: none !important; }
        }
      `}</style>
    </div>
  );
}
