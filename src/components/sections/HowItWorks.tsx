import Reveal from "@/components/animations/Reveal";
import { Search, FileText, Handshake } from "lucide-react";

const STEPS_SPONSOR = [
  {
    icon: Search,
    title: "Find the right stage",
    body: "Filter events by city, category, audience size and funding stage — then judge the fit from real numbers.",
  },
  {
    icon: FileText,
    title: "Pick a tier",
    body: "Every listing spells out exact pricing, perks and slots left. No waiting for a deck to arrive.",
  },
  {
    icon: Handshake,
    title: "Send an enquiry",
    body: "One structured message to the organizer. They reply, you close, your brand is on stage.",
  },
];

const STEPS_ORGANIZER = [
  {
    icon: FileText,
    title: "List your event",
    body: "Audience, dates, funding goal — the intake takes minutes and your listing goes live.",
  },
  {
    icon: Search,
    title: "Get discovered",
    body: "Sponsors searching your category and city find you. You see who's looking.",
  },
  {
    icon: Handshake,
    title: "Track and close",
    body: "Enquiries land in one inbox with the tier and budget attached. Sign and get back to the event.",
  },
];

export default function HowItWorks() {
  return (
    <section className="border-y border-ink-line bg-ink-soft py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.3em] text-ember">
            How it works
          </p>
          <h2 className="font-display mt-4 max-w-2xl text-4xl leading-tight sm:text-5xl">
            Two journeys, one handshake.
          </h2>
        </Reveal>

        <div className="mt-16 grid gap-16 lg:grid-cols-2">
          {[
            { label: "For sponsors", steps: STEPS_SPONSOR },
            { label: "For organizers", steps: STEPS_ORGANIZER },
          ].map((col) => (
            <div key={col.label}>
              <Reveal>
                <h3 className="text-sm font-medium uppercase tracking-widest text-bone-dim">
                  {col.label}
                </h3>
              </Reveal>
              <div className="mt-8 space-y-10">
                {col.steps.map((s, i) => (
                  <Reveal key={s.title} delay={i * 0.1}>
                    <div className="flex gap-5">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink-line bg-ink">
                        <s.icon size={20} className="text-ember" />
                      </div>
                      <div>
                        <p className="font-medium">
                          <span className="text-ember mr-2 text-sm">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          {s.title}
                        </p>
                        <p className="mt-1.5 text-sm text-bone-dim">{s.body}</p>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
