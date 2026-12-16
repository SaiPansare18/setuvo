import Link from "next/link";
import { ArrowRight } from "lucide-react";
import EventCard from "@/components/events/EventCard";
import EmptyEventCard from "@/components/events/EmptyEventCard";
import Reveal from "@/components/animations/Reveal";

export default function FeaturedEvents() {
  // We'll show empty placeholder cards since there are no live listings yet
  const hasEvents = false;

  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-ember">
                Live listings
              </p>
              <h2 className="font-display mt-4 text-4xl leading-tight sm:text-5xl">
                Events looking for backers right now.
              </h2>
            </div>
            <Link
              href="/events"
              className="group inline-flex items-center gap-2 text-sm text-bone-dim transition-colors hover:text-ember"
            >
              View all events
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((_, i) => (
            <EmptyEventCard key={i} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
