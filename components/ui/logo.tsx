"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

function mapCover(video: HTMLVideoElement, dest: DOMRect) {
  const box = video.getBoundingClientRect();
  const videoWidth = video.videoWidth;
  const videoHeight = video.videoHeight;
  const scale = Math.max(box.width / videoWidth, box.height / videoHeight);
  const shownWidth = videoWidth * scale;
  const shownHeight = videoHeight * scale;
  const originX = box.left + (box.width - shownWidth) / 2;
  const originY = box.top + (box.height - shownHeight) / 2;

  return {
    sx: (dest.left - originX) / scale,
    sy: (dest.top - originY) / scale,
    sw: Math.max(1, dest.width / scale),
    sh: Math.max(1, dest.height / scale),
  };
}

function washToMatchHero(ctx: CanvasRenderingContext2D, width: number, height: number, dest: DOMRect) {
  ctx.fillStyle = "rgba(7, 22, 45, 0.20)";
  ctx.fillRect(0, 0, width, height);

  const across = dest.left / Math.max(1, window.innerWidth);
  if (across < 0.5) {
    const u = across / 0.5;
    const alpha = 0.55 * (1 - u) + 0.25 * u;
    const r = 3 * (1 - u) + 4 * u;
    const g = 18 * (1 - u) + 29 * u;
    const b = 37 * (1 - u) + 57 * u;
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
  } else {
    const u = (across - 0.5) / 0.5;
    ctx.fillStyle = `rgba(4, 29, 57, ${0.25 * (1 - u)})`;
  }
  ctx.fillRect(0, 0, width, height);

  const down = dest.top / Math.max(1, window.innerHeight);
  const topAlpha = down < 0.5 ? 0.1 * (1 - down / 0.5) : 0.4 * ((down - 0.5) / 0.5);
  ctx.fillStyle = `rgba(3, 16, 31, ${topAlpha})`;
  ctx.fillRect(0, 0, width, height);
}

function VideoMatchedHalo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let raf = 0;

    const paint = () => {
      const video = document.querySelector<HTMLVideoElement>("#home video");
      const dest = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(2, Math.round(dest.width * dpr));
      const height = Math.max(2, Math.round(dest.height * dpr));
      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      ctx.clearRect(0, 0, width, height);

      if (video && video.readyState >= 2 && video.videoWidth > 0) {
        const { sx, sy, sw, sh } = mapCover(video, dest);
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, width, height);
        washToMatchHero(ctx, width, height, dest);
        ctx.fillStyle = "rgba(0, 0, 0, 0.22)";
        ctx.fillRect(0, 0, width, height);
      }

      raf = requestAnimationFrame(paint);
    };

    raf = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[180%] w-[190%]"
      style={{
        translate: "-50% -50%",
        maskImage:
          "radial-gradient(ellipse at center, #000 28%, transparent 72%)",
        WebkitMaskImage:
          "radial-gradient(ellipse at center, #000 28%, transparent 72%)",
      }}
    />
  );
}

export default function Logo({ light = false }: { light?: boolean } = {}) {
  return (
    <span className="relative inline-flex items-center">
      {light ? <VideoMatchedHalo /> : null}
      <Image
        src="/images/logo.png"
        alt="CHEMDIST GROUP"
        width={160}
        height={50}
        priority
        className={`relative h-auto w-[110px] object-contain sm:w-[120px] lg:w-[130px] ${
          light ? "[filter:drop-shadow(0_1px_8px_rgba(0,0,0,0.4))]" : ""
        }`}
      />
    </span>
  );
}
