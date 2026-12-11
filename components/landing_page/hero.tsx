"use client";

import { useEffect, useRef, useState } from "react";

import Navbar from "@/components/navbar";
import Button from "@/components/ui/button";
import Container from "../container";

const TYPING_WORDS = [
  { text: "Molecules", className: "text-white" },
  { text: "Industries", className: "text-white" },
] as const;

export default function Hero() {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [navbarVariant, setNavbarVariant] = useState<"light" | "dark">("dark");
  const [wordIndex, setWordIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  // Keep the header dark while it sits over the video, then flip to light.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    const updateNavbar = () => {
      const heroBottom = hero.getBoundingClientRect().bottom;
      setNavbarVariant((current) => {
        const next = heroBottom <= 96 ? "light" : "dark";
        return current === next ? current : next;
      });
    };

    updateNavbar();
    const observer = new IntersectionObserver(updateNavbar, {
      threshold: [0, 0.08, 0.2, 1],
    });
    observer.observe(hero);
    window.addEventListener("scroll", updateNavbar, { passive: true });
    window.addEventListener("resize", updateNavbar);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateNavbar);
      window.removeEventListener("resize", updateNavbar);
    };
  }, []);

  // Autoplay can fail on some browsers until the element is ready.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const play = () => {
      void video.play().catch(() => {
        // Autoplay blocked — poster remains visible.
      });
    };

    if (video.readyState >= 2) play();
    else video.addEventListener("loadeddata", play, { once: true });
  }, []);

  // Type / delete Molecules & Industries while "Transforming" stays fixed.
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      setTypedText(TYPING_WORDS[wordIndex].text);
      return;
    }

    const fullWord = TYPING_WORDS[wordIndex].text;
    const typingSpeed = isDeleting ? 45 : 95;
    const pauseAtEnd = 1600;
    const pauseAtStart = 280;

    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && typedText === fullWord) {
      timeout = setTimeout(() => setIsDeleting(true), pauseAtEnd);
    } else if (isDeleting && typedText === "") {
      timeout = setTimeout(() => {
        setIsDeleting(false);
        setWordIndex((current) => (current + 1) % TYPING_WORDS.length);
      }, pauseAtStart);
    } else {
      timeout = setTimeout(() => {
        setTypedText(
          fullWord.slice(
            0,
            typedText.length + (isDeleting ? -1 : 1),
          ),
        );
      }, typingSpeed);
    }

    return () => clearTimeout(timeout);
  }, [typedText, isDeleting, wordIndex]);

  const activeWord = TYPING_WORDS[wordIndex];

  return (
    <>
      <Navbar variant={navbarVariant} />

      <section
        ref={heroRef}
        id="home"
        className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#0a223e] text-white"
      >
        {/* Full-bleed brand video */}
        <video
          ref={videoRef}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
          src="/videos/CD%20WEBSITE%20VIDEO%20new.mp4"
          poster="/images/landing-page/Chemdist-poster.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />

        {/* Light overlays — keep text readable without washing out the video */}
        <div className="absolute inset-0 -z-10 bg-[#07162d]/20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#031225]/55 via-[#041d39]/25 to-transparent" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#03101f]/40 via-transparent to-[#03101f]/10" />

        <Container className="relative z-10 flex flex-1 flex-col justify-center pb-16 pt-[110px] lg:pt-[120px]">
          <h1 className="section-heading mb-6 max-w-[820px] text-balance">
            <span className="inline">Transforming </span>
            <span className={`inline ${activeWord.className}`}>
              {typedText}
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-[0.85em] w-[3px] translate-y-[0.08em] bg-white align-baseline animate-pulse"
              />
            </span>
            <span className="sr-only">Molecules and Industries</span>
          </h1>

          <p className="max-w-[470px] text-base leading-[1.65] text-white/80">
            Integrated process engineering, advanced technologies, and sustainable
            industrial solutions—engineered in India for global industries.
          </p>

          <div className="mt-8">
            <Button
              href="/contact"
              size="sm"
              variant="light"
              className="py-1 text-sm font-heading"
              circleClassName="h-8 w-8"
            >
              Discuss a project
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
