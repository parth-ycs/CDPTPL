"use client";

import Image from "next/image";

export default function Logo({ light = false }: { light?: boolean } = {}) {
  return (
    <Image
      src="/images/logo.png"
      alt="CHEMDIST GROUP"
      width={160}
      height={50}
      priority
      className={`h-auto w-[110px] object-contain sm:w-[120px] lg:w-[130px] ${
        light
          ? "[filter:drop-shadow(0_0_0.6px_#fff)_drop-shadow(0_0_1.2px_#fff)_drop-shadow(0_1px_2px_rgba(255,255,255,0.7))]"
          : ""
      }`}
    />
  );
}