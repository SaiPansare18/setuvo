"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/animations/gsap";

const CHAPTERS = [
  {
    kicker: "01 — The problem",
    title: "Sponsorship runs on who you know.",
    body: "Organizers draft decks, hunt for contacts, and send a hundred emails that mostly vanish. Sponsors miss events that were exactly what they were looking for. The market runs on luck.",
  },
  {
    kicker: "02 — The bridge",
    title: "One place. Both sides.",
    body: "List your event with real numbers — audience, tiers, what's left to fund. Sponsors browse by category, city, and budget, and reach out directly. No middlemen deciding who gets seen.",
  },
  {
    kicker: "03 — The close",
    title: "From brief to signed tier.",
    body: "Sponsors send a structured enquiry against a specific tier. Organizers track every conversation in one place. Deals close in days, not seasons.",
  },
];

export default function PinnedStory() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (prefersReduced) return;

      const panels = gsap.utils.toArray<HTMLElement>(".story-panel");
      panels.forEach((panel) => {
        gsap.fromTo(
          panel.querySelector(".story-inner"),
          { opacity: 0.15, y: 40, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: panel,
              start: "top 65%",
              end: "top 25%",
              scrub: true,
            },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative bg-ink">
      <div className="mx-auto max-w-4xl px-6 py-24 lg:px-10">
        {CHAPTERS.map((c) => (
          <div key={c.kicker} className="story-panel py-24 sm:py-32">
            <div className="story-inner">
              <p className="text-xs uppercase tracking-[0.3em] text-ember">
                {c.kicker}
              </p>
              <h2 className="font-display mt-6 text-4xl leading-tight sm:text-5xl lg:text-6xl">
                {c.title}
              </h2>
              <p className="mt-6 max-w-2xl text-lg text-bone-dim">{c.body}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
