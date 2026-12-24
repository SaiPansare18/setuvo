"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Navbar from "@/components/navigation/Navbar";
import SponsorActions from "@/components/home/SponsorActions";
import { useAuth } from "@/lib/supabase/auth-context";

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-ink text-bone relative overflow-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6 lg:px-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-4xl mx-auto"
        >
          <span className="inline-block rounded-full bg-ink-line/40 border border-ink-line px-4 py-1.5 text-xs uppercase tracking-widest text-ember mb-6">
            The Event & Sponsor Bridge
          </span>
          <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl tracking-tight text-bone mb-8 leading-[1.05]">
            Where events meet their <span className="text-ember">sponsors</span>.
          </h1>
          <p className="text-bone-dim text-lg sm:text-xl max-w-2xl mx-auto mb-12 font-light leading-relaxed">
            SETUVO connects event organizers with the right sponsors. Discover events, list your own, and close sponsorship deals without the cold-email loop.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href={user ? "/dashboard" : "/auth"}
              className="rounded-full bg-ember px-8 py-4 font-medium text-ink transition-transform hover:scale-105 hover:bg-ember-soft shadow-lg shadow-ember/20"
            >
              {user ? "Go to Dashboard" : "Get Started with Google"}
            </Link>
            <a
              href="#how-it-works"
              className="rounded-full border border-ink-line bg-ink-soft px-8 py-4 font-medium text-bone transition-colors hover:border-ember/40 hover:text-ember"
            >
              Learn More
            </a>
            <SponsorActions />
          </div>
        </motion.div>
      </section>

      {/* Feature Explainer / How It Works */}
      <section id="how-it-works" className="py-24 border-t border-ink-line/60 bg-ink-soft/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <h2 className="font-display text-3xl sm:text-4xl text-bone mb-4">
              Designed for Both Sides of the Table
            </h2>
            <p className="text-bone-dim text-sm sm:text-base">
              One unified platform for organizers looking for backing and sponsors seeking impact.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="rounded-3xl border border-ink-line bg-ink-soft p-8 sm:p-10 relative overflow-hidden group hover:border-ember/40 transition-colors"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-ember/5 rounded-full blur-2xl group-hover:bg-ember/10 transition-colors" />
              <span className="text-xs uppercase tracking-widest text-ember font-semibold mb-4 block">For Organizers</span>
              <h3 className="font-display text-2xl text-bone mb-4">List events & secure backing</h3>
              <p className="text-bone-dim text-sm leading-relaxed mb-6">
                Publish your upcoming events, specify your sponsorship tiers, and let verified sponsors apply directly to support your vision.
              </p>
              <ul className="space-y-2 text-xs text-bone-dim">
                <li className="flex items-center gap-2">✓ Verified sponsor network</li>
                <li className="flex items-center gap-2">✓ Streamlined role verification</li>
                <li className="flex items-center gap-2">✓ Direct partnership workflows</li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.4 }}
              className="rounded-3xl border border-ink-line bg-ink-soft p-8 sm:p-10 relative overflow-hidden group hover:border-ember/40 transition-colors"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-ember/5 rounded-full blur-2xl group-hover:bg-ember/10 transition-colors" />
              <span className="text-xs uppercase tracking-widest text-ember font-semibold mb-4 block">For Sponsors</span>
              <h3 className="font-display text-2xl text-bone mb-4">Discover high-impact events</h3>
              <p className="text-bone-dim text-sm leading-relaxed mb-6">
                Browse curated professional and community events, request sponsor access, and back experiences that align with your brand values.
              </p>
              <ul className="space-y-2 text-xs text-bone-dim">
                <li className="flex items-center gap-2">✓ Curated event catalog</li>
                <li className="flex items-center gap-2">✓ Transparent sponsorship requests</li>
                <li className="flex items-center gap-2">✓ Brand alignment matching</li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer Call to Action */}
      <section className="py-24 px-6 lg:px-10 text-center border-t border-ink-line/60">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto"
        >
          <h2 className="font-display text-4xl sm:text-5xl text-bone mb-6">
            Ready to transform how you partner?
          </h2>
          <p className="text-bone-dim text-base sm:text-lg mb-8">
            Join SETUVO today with your Google account and get started in seconds.
          </p>
          <Link
            href={user ? "/dashboard" : "/auth"}
            className="inline-block rounded-full bg-ember px-8 py-4 font-medium text-ink transition-transform hover:scale-105 hover:bg-ember-soft shadow-xl shadow-ember/20"
          >
            {user ? "Go to Dashboard" : "Sign In / Create Account"}
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
