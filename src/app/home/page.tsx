"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/supabase/auth-context";
import Link from "next/link";
import { getEvents } from "@/lib/supabase/queries";
import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";

function RoleRequestForm({
  requested_role,
  onSubmit,
}: {
  requested_role: "organizer" | "sponsor";
  onSubmit: (reason: string) => Promise<void>;
}) {
  const [reason, setReason] = useState("");
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Please enter a reason for your request.");
      return;
    }
    setError(null);
    setUploading(true);
    try {
      await onSubmit(reason);
      setSuccess(true);
      setReason("");
    } catch (err) {
      console.error("Role request failed:", err);
      setError("Failed to submit role request. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-ink-line bg-ink-soft p-8">
      <h2 className="font-display text-2xl mb-6">
        {requested_role === "organizer"
          ? "Apply to be an Organiser"
          : "Apply to be a Sponsor"}
      </h2>

      {success ? (
        <div className="bg-ember/10 p-4 rounded mb-4 text-center">
          <p className="text-ember">Request submitted successfully!</p>
        </div>
      ) : error ? (
        <div className="bg-rose-500/10 p-4 rounded mb-4 text-center">
          <p className="text-rose-400 text-sm">{error}</p>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="reason" className="block text-xs uppercase tracking-widest text-bone-dim mb-2">
            Reason for requesting {requested_role === "organizer" ? "organiser" : "sponsor"} role
          </label>
          <textarea
            id="reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={`Tell us why you'd like to be a ${requested_role === "organizer" ? "organiser" : "sponsor"}...`}
            className="w-full rounded-xl border border-ink-line bg-ink-soft px-4 py-3 text-sm outline-none focus:border-ember resize-none"
          />
        </div>

        {error && (
          <p className="text-xs text-rose-400">{error}</p>
        )}

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={uploading}
            className={`inline-flex w-full items-center justify-center gap-2 rounded-full bg-ember px-6 py-3.5 font-medium text-ink transition-colors hover:bg-ember-soft disabled:opacity-60 ${uploading ? "opacity-50" : ""}`}
          >
            {uploading ? "Submitting…" : "Submit Request"}
          </button>
          <Link
            href="/events"
            className="inline-flex w-full items-center justify-center rounded-full bg-ink/5 px-6 py-3.5 font-medium text-bone-dim transition-colors hover:text-bone"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();
  const [events, setEvents] = useState<{ id: string; title: string; organizer: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getEvents().then((fetchedEvents) => {
      if (!cancelled) {
        setEvents(
          fetchedEvents.map((e) => ({
            id: e.id,
            title: e.title,
            organizer: e.organizer,
          }))
        );
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="rounded-2xl border border-ink-line bg-ink-soft p-8">
          <p className="font-display text-ember">Loading events…</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 min-h-screen flex flex-col items-center justify-center p-8">
        <h1 className="font-display text-4xl text-bone mb-4">
          Welcome to SETUVO
        </h1>
        <p className="text-bone-dim text-lg mb-12">
          Sign in with Google to browse events and apply for roles.
        </p>
        <button
          onClick={() =>
            router.replace("/auth?mode=signin&provider=google")
          }
          className="inline-flex items-center gap-2 rounded-full bg-ember px-8 py-3.5 font-medium text-ink transition-colors hover:bg-ember-soft"
        >
          <span>Continue with Google</span>
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <div className="mb-12">
          <h1 className="font-display text-4xl text-bone mb-4">
            Discover Events
          </h1>
          <p className="text-bone-dim text-lg">
            Browse upcoming events and apply for a role to get involved.
          </p>
        </div>

        {events.length === 0 && (
          <div className="rounded-2xl border border-ink-line bg-ink-soft p-8 text-center">
            <p className="text-bone-dim">No events found.</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {events.map((event) => (
            <div
              key={event.id}
              className="rounded-2xl border border-ink-line bg-ink-soft p-6 hover:border-ember/40 transition-colors"
            >
              <h2 className="font-display text-xl mb-2">{event.title}</h2>
              <p className="text-bone-dim text-sm">{event.organizer}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-ink-line bg-ink-soft p-8 max-w-2xl">
          <h2 className="font-display text-2xl mb-6">
            Apply for a Role
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <RoleRequestForm
              requested_role="organizer"
              onSubmit={(reason) =>
                (async () => {
                  const supabase = getBrowserClient();
                  if (supabase) {
                    await supabase
                      .from("role_requests")
                      .insert({ profile_id: user!.id, requested_role: "organizer", status: "submitted", reason });
                  }
                })()
              }
            />
            <RoleRequestForm
              requested_role="sponsor"
              onSubmit={(reason) =>
                (async () => {
                  const supabase = getBrowserClient();
                  if (supabase) {
                    await supabase
                      .from("role_requests")
                      .insert({ profile_id: user!.id, requested_role: "sponsor", status: "submitted", reason });
                  }
                })()
              }
            />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}