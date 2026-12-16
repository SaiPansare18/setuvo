"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ArrowDown } from "lucide-react";
import { gsap, useGSAP } from "@/lib/animations/gsap";

export default function Hero() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (prefersReduced) return;

      const tl = gsap.timeline({ delay: 0.2 });
      tl.fromTo(
        ".hero-eyebrow",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" },
      )
        .fromTo(
          ".hero-line",
          { opacity: 0, y: 60 },
          { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: "power3.out" },
          "-=0.3",
        )
        .fromTo(
          ".hero-sub",
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
          "-=0.5",
        )
        .fromTo(
          ".hero-cta",
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, ease: "power3.out" },
          "-=0.4",
        );

      gsap.to(".hero-word-outline", {
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
        yPercent: -30,
        opacity: 0.3,
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative flex min-h-svh flex-col justify-center overflow-hidden px-6 pt-24 pb-20 lg:px-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 top-1/4 h-[34rem] w-[34rem] rounded-full bg-ember/10 blur-[120px]"
      />
      <div
        aria-hidden
        className="hero-word-outline pointer-events-none absolute -bottom-10 left-0 select-none font-display text-[22vw] leading-none text-outline opacity-10"
      >
        SETUVO
      </div>

      <div className="relative mx-auto w-full max-w-7xl">
        <p className="hero-eyebrow text-xs uppercase tracking-[0.3em] text-ember">
          Event sponsorship, solved
        </p>
        <h1 className="font-display mt-6 max-w-5xl text-5xl leading-[1.02] sm:text-7xl lg:text-8xl">
          <span className="hero-line block">Every great event</span>
          <span className="hero-line block">
            deserves a <span className="italic text-ember">backer</span>.
          </span>
        </h1>
        <p className="hero-sub mt-8 max-w-xl text-lg text-bone-dim">
          SETUVO connects organizers running remarkable events with sponsors looking for real audiences — no cold-email loops, no gatekeepers.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/organizer"
            className="hero-cta inline-flex items-center gap-2 rounded-full bg-ember px-8 py-4 font-medium text-ink transition-colors hover:bg-ember-soft"
          >
            List your event
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
          <Link
            href="/events"
            className="hero-cta inline-flex items-center gap-2 rounded-full border border-ink-line px-7 py-3.5 font-medium text-bone transition-colors hover:border-bone-dim"
          >
            Discover events
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
          <Link
            href="/sponsors"
            className="hero-cta inline-flex items-center gap-2 rounded-full border border-ink-line px-7 py-3.5 font-medium text-bone transition-colors hover:border-bone-dim"
          >
            Discover sponsors
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

      </div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-bone-dim hidden md:block">
        <ArrowDown size={18} className="animate-bounce" />
      </div>
    </section>
  );
}