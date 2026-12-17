"use client"
import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  X,
  Send,
  Users,
  Tag,
  Wallet,
  CircleCheck,
} from "lucide-react";
import type { Sponsor, SponsorOpportunity } from "@/types";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Reveal from "@/components/animations/Reveal";
import SmoothScroll from "@/components/animations/SmoothScroll";
import { saveRequest } from "@/lib/requests";
import { getSponsorBySlug } from "@/lib/supabase/queries";
import { formatNumber } from "@/lib/utils/format";
import { useAuth } from "@/lib/supabase/auth-context";

function ProposalForm({
  sponsor,
  onDone,
}: {
  sponsor: { id: string; name: string };
  onDone: () => void;
}) {
  const [organizerName, setOrganizerName] = useState("");
  const [organizerEmail, setOrganizerEmail] = useState("");
  const [eventName, setEventName] = useState("");
  const [eventCity, setEventCity] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [expectedAudience, setExpectedAudience] = useState("");
  const [requirements, setRequirements] = useState("");
  const [proposedAmount, setProposedAmount] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const { user } = useAuth();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    const next: Record<string, string> = {};
    if (!organizerName.trim()) next.organizerName = "Your name is required.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(organizerEmail))
      next.organizerEmail = "Enter a valid email.";
    if (!eventName.trim()) next.eventName = "Event name is required.";
    if (!eventCity.trim()) next.eventCity = "City is required.";
    if (!eventDate) next.eventDate = "Event date is required.";
    const audience = Number(expectedAudience);
    if (!audience || audience < 1)
      next.expectedAudience = "Enter an expected audience of 1 or more.";
    if (requirements.trim().length < 10)
      next.requirements = "Describe what you need (10+ characters).";
    const amount = Number(proposedAmount);
    if (!amount || amount < 1) next.proposedAmount = "Enter a proposed amount.";
    if (message.trim().length < 10)
      next.message = "Tell the sponsor a bit more (10+ characters).";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    if (!user) {
      setSubmitError("Please sign in to send a sponsorship request.");
      return;
    }

    setSending(true);
    try {
      await saveRequest(
        {
          sponsorId: sponsor.id,
          sponsorName: sponsor.name,
          organizerName: organizerName.trim(),
          organizerEmail: organizerEmail.trim(),
          eventName: eventName.trim(),
          eventCity: eventCity.trim(),
          eventDate,
          expectedAudience: audience,
          requirements: requirements.trim(),
          proposedAmount: amount,
          message: message.trim(),
        },
        user.id,
      );
      onDone();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Could not send the request. Please try again.",
      );
    } finally {
      setSending(false);
    }
  };

  const field =
    "mt-1.5 w-full rounded-xl border border-ink-line bg-ink px-4 py-3 text-sm outline-none focus:border-ember";
  const label = "text-xs uppercase tracking-widest text-bone-dim";

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl border border-ink-line bg-ink-soft p-8">
      <p className="font-display text-2xl">Approach {sponsor.name}</p>
      <p className="mt-1 text-sm text-bone-dim">
        Pitch your event with requirements and a proposed amount. The request
        lands in your tracker as Pending.
      </p>

      <div className="mt-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="orgName" className={label}>Your name / organization</label>
            <input
              id="orgName"
              value={organizerName}
              onChange={(e) => setOrganizerName(e.target.value)}
              className={field}
            />
            {errors.organizerName && (
              <p className="mt-1 text-xs text-rose-400">{errors.organizerName}</p>
            )}
          </div>
          <div>
            <label htmlFor="orgEmail" className={label}>Work email</label>
            <input
              id="orgEmail"
              type="email"
              value={organizerEmail}
              onChange={(e) => setOrganizerEmail(e.target.value)}
              className={field}
            />
            {errors.organizerEmail && (
              <p className="mt-1 text-xs text-rose-400">{errors.organizerEmail}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="evName" className={label}>Event name</label>
            <input
              id="evName"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              className={field}
            />
            {errors.eventName && (
              <p className="mt-1 text-xs text-rose-400">{errors.eventName}</p>
            )}
          </div>
          <div>
            <label htmlFor="evCity" className={label}>City</label>
            <input
              id="evCity"
              value={eventCity}
              onChange={(e) => setEventCity(e.target.value)}
              className={field}
            />
            {errors.eventCity && (
              <p className="mt-1 text-xs text-rose-400">{errors.eventCity}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="evDate" className={label}>Event date</label>
            <input
              id="evDate"
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className={field}
            />
            {errors.eventDate && (
              <p className="mt-1 text-xs text-rose-400">{errors.eventDate}</p>
            )}
          </div>
          <div>
            <label htmlFor="evAud" className={label}>Expected audience</label>
            <input
              id="evAud"
              type="number"
              min={1}
              value={expectedAudience}
              onChange={(e) => setExpectedAudience(e.target.value)}
              className={field}
            />
            {errors.expectedAudience && (
              <p className="mt-1 text-xs text-rose-400">{errors.expectedAudience}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="req" className={label}>Sponsorship requirements</label>
          <textarea
            id="req"
            rows={3}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="What you want from the sponsor — activation space, prizes, stage naming…"
            className={`${field} resize-none`}
          />
          {errors.requirements && (
            <p className="mt-1 text-xs text-rose-400">{errors.requirements}</p>
          )}
        </div>

        <div>
          <label htmlFor="amt" className={label}>Proposed amount (₹)</label>
          <input
            id="amt"
            type="number"
            min={1}
            value={proposedAmount}
            onChange={(e) => setProposedAmount(e.target.value)}
            className={field}
          />
          {errors.proposedAmount && (
            <p className="mt-1 text-xs text-rose-400">{errors.proposedAmount}</p>
          )}
        </div>

        <div>
          <label htmlFor="msg" className={label}>Message to the sponsor</label>
          <textarea
            id="msg"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Why your event fits their brand…"
            className={`${field} resize-none`}
          />
          {errors.message && (
            <p className="mt-1 text-xs text-rose-400">{errors.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={sending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ember px-6 py-3.5 font-medium text-ink transition-colors hover:bg-ember-soft disabled:opacity-50"
        >
          <Send size={16} /> {sending ? "Sending..." : "Send sponsorship request"}
        </button>
        {submitError && (
          <p className="mt-2 text-center text-xs text-rose-400">
            {submitError}
          </p>
        )}
        <p className="text-center text-xs text-bone-dim">
          Requests are sent directly to organizers through our platform.
        </p>
      </div>
    </form>
  );
}

function ProposalSuccess({ onReset }: { onReset: () => void }) {
  return (
    <div className="rounded-2xl border border-ember/40 bg-ember/10 p-8 text-center">
      <CircleCheck size={32} className="mx-auto text-ember" />
      <p className="font-display mt-4 text-2xl">Request sent.</p>
      <p className="mt-2 text-sm text-bone-dim">
        Your sponsorship request is now tracked as Pending on the{" "}
        <Link href="/requests" className="text-ember hover:underline">
          Requests
        </Link>{" "}
        page. In this demonstration the sponsor responds illustratively — no
        real brand has been contacted.
      </p>
      <button
        onClick={onReset}
        className="mt-6 inline-flex items-center gap-2 rounded-full border border-ink-line px-6 py-3 text-sm hover:border-bone-dim"
      >
        Send another request
      </button>
    </div>
  );
}

export default function SponsorProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <div className="h-10 w-10 animate-pulse rounded-full border border-ink-line bg-ink-soft" />
        </div>
      }
    >
      <SponsorProfileContent params={params} />
    </Suspense>
  );
}

function SponsorProfileContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { role } = useAuth();
  const [sponsor, setSponsor] = useState<Sponsor | null>(null);
  const [loading, setLoading] = useState(true);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    getSponsorBySlug(slug).then((s) => {
      setSponsor(s);
      setLoading(false);
    });
  }, [slug]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-pulse rounded-full border border-ink-line bg-ink-soft" />
      </div>
    );
  }

  if (!sponsor) {
    return (
      <>
        <Navbar />
        <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-24 text-center">
          <p className="font-display text-5xl">Sponsor not found.</p>
          <p className="text-bone-dim">This listing may have been removed.</p>
          <Link
            href="/sponsors"
            className="inline-flex items-center gap-2 rounded-full border border-ink-line px-6 py-3 text-sm hover:border-bone-dim"
          >
            <ArrowLeft size={16} /> Back to sponsors
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main className="flex-1 pt-28">
        <div className="mx-auto max-w-7xl px-6 pb-24 lg:px-10">
          <Link
            href="/sponsors"
            className="inline-flex items-center gap-2 text-sm text-bone-dim transition-colors hover:text-bone"
          >
            <ArrowLeft size={16} /> All sponsors
          </Link>

          <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_460px]">
            <div>
              <Reveal>
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ember/15 font-display text-2xl text-ember">
                    {sponsor.name
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div>
                    <h1 className="font-display text-4xl leading-tight sm:text-5xl">
                      {sponsor.name}
                    </h1>
                    <p className="mt-1 text-xs uppercase tracking-widest text-ember-soft">
                      {sponsor.industry}
                    </p>
                  </div>
                </div>
                <p className="mt-6 text-lg text-bone-dim">{sponsor.tagline}</p>
                <p className="mt-4 leading-relaxed text-bone-dim">
                  {sponsor.description}
                </p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {sponsor.tags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-ink-soft px-3 py-1 text-xs text-bone-dim"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {[
                    {
                      icon: Wallet,
                      label: "Typical range",
                      value: sponsor.typicalTicketSize,
                    },
                    {
                      icon: Users,
                      label: "Min audience",
                      value: `${formatNumber(sponsor.minAudience)}+`,
                    },
                    {
                      icon: Tag,
                      label: "Focus areas",
                      value: sponsor.focusCategories
                        .map((c) => c[0].toUpperCase() + c.slice(1))
                        .join(", "),
                    },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-2xl border border-ink-line bg-ink-soft p-4"
                    >
                      <s.icon size={16} className="text-ember" />
                      <p className="mt-3 text-xs uppercase tracking-widest text-bone-dim">
                        {s.label}
                      </p>
                      <p className="mt-1 text-sm font-medium">{s.value}</p>
                    </div>
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.15}>
                <h2 className="font-display mt-16 text-3xl">
                  Sponsorship opportunities
                </h2>
                <div className="mt-6 space-y-4">
                  {sponsor.opportunities.map((o) => (
                    <OpportunityCard key={o.id} opportunity={o} />
                  ))}
                </div>
              </Reveal>

              <Reveal delay={0.2}>
                <h2 className="font-display mt-16 text-3xl">
                  What they look for
                </h2>
                <ul className="mt-6 space-y-3">
                  {sponsor.criteria.map((c) => (
                    <li
                      key={c}
                      className="flex items-start gap-3 rounded-2xl border border-ink-line bg-ink-soft p-4 text-sm text-bone-dim"
                    >
                      <Check size={16} className="mt-0.5 shrink-0 text-ember" />
                      {c}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <div className="lg:sticky lg:top-24 lg:self-start">
              {role && role !== "organizer" ? (
                <div className="rounded-2xl border border-dashed border-ink-line p-8 text-center">
                  <p className="font-display text-xl">
                    Organizers only.
                  </p>
                  <p className="mt-2 text-sm text-bone-dim">
                    Sign in as an organizer to send {sponsor.name} a
                    sponsorship request.
                  </p>
                  <Link
                    href="/auth"
                    className="mt-6 inline-block rounded-full bg-ember px-6 py-2.5 text-sm text-ink transition-colors hover:bg-ember-soft"
                  >
                    Sign in
                  </Link>
                </div>
              ) : sent ? (
                <ProposalSuccess onReset={() => setSent(false)} />
              ) : (
                <ProposalForm
                  sponsor={{ id: sponsor.id, name: sponsor.name }}
                  onDone={() => setSent(true)}
                />
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function OpportunityCard({ opportunity }: { opportunity: SponsorOpportunity }) {
  return (
    <div className="rounded-2xl border border-ink-line bg-ink-soft p-6 transition-colors hover:border-ember/40">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-display text-xl">{opportunity.title}</p>
        <p className="font-display text-lg text-ember">
          {opportunity.budgetRange}
        </p>
      </div>
      <p className="mt-2 text-sm text-bone-dim">{opportunity.description}</p>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {opportunity.deliverables.map((d) => (
          <li key={d} className="flex items-start gap-2 text-sm text-bone-dim">
            <Check size={15} className="mt-0.5 shrink-0 text-ember" />
            {d}
          </li>
        ))}
      </ul>
    </div>
  );
}
