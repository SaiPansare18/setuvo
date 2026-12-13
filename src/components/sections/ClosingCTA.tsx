import Link from "next/link";
import Reveal from "@/components/animations/Reveal";

export default function ClosingCTA() {
  return (
    <section className="relative overflow-hidden py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[30rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember/10 blur-[140px]"
      />
      <div className="relative mx-auto max-w-4xl px-6 text-center lg:px-10">
        <Reveal>
          <h2 className="font-display text-5xl leading-tight sm:text-6xl lg:text-7xl">
            Your event&apos;s next backer
            <br />
            is <span className="italic text-ember">already looking</span>.
          </h2>
          <p className="mx-auto mt-8 max-w-xl text-lg text-bone-dim">
            Whether you&apos;re filling funding tiers or looking for your next
            brand moment — start on SETUVO.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/organizer"
              className="rounded-full bg-ember px-8 py-4 font-medium text-ink transition-colors hover:bg-ember-soft"
            >
              List your event
            </Link>
            <Link
              href="/sponsor"
              className="rounded-full border border-ink-line px-8 py-4 font-medium text-bone transition-colors hover:border-bone-dim"
            >
              I&apos;m a sponsor
            </Link>
            <Link
              href="/sponsors"
              className="rounded-full border border-ink-line px-8 py-4 font-medium transition-colors hover:border-bone-dim"
            >
              Discover sponsors
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
