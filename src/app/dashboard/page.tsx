"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Navbar from "@/components/navigation/Navbar";

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-ink text-bone relative overflow-hidden">
      <Navbar />

      {/* Events Section */}
      <section className="py-24 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-3xl sm:text-4xl text-bone mb-4">
              Upcoming Events
            </h2>
            <p className="text-bone-dim text-base">
              Discover events looking for sponsorship backing
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Sample Event Card 1 */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="rounded-2xl border border-ink-line bg-ink-soft p-6 hover:border-ember/40 transition-colors cursor-pointer"
            >
              <div className="absolute top-0 right-0 w-12 h-12 bg-ember/5 rounded-full blur-xs group-hover:bg-ember/10 transition-colors" />
              <h3 className="font-display text-xl text-bone mb-2">Tech Conference 2025</h3>
              <p className="text-bone-dim text-sm">San Francisco, CA • June 15-17</p>
              <p className="text-ember text-sm font-medium mt-2">View Details</p>
            </motion.div>

            {/* Sample Event Card 2 */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="rounded-2xl border border-ink-line bg-ink-soft p-6 hover:border-ember/40 transition-colors cursor-pointer"
            >
              <div className="absolute top-0 right-0 w-12 h-12 bg-ember/5 rounded-full blur-xs group-hover:bg-ember/10 transition-colors" />
              <h3 className="font-display text-xl text-bone mb-2">Music Festival</h3>
              <p className="text-bone-dim text-sm">New York, NY • July 20-22</p>
              <p className="text-ember text-sm font-medium mt-2">View Details</p>
            </motion.div>

            {/* Sample Event Card 3 */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="rounded-2xl border border-ink-line bg-ink-soft p-6 hover:border-ember/40 transition-colors cursor-pointer"
            >
              <div className="absolute top-0 right-0 w-12 h-12 bg-ember/5 rounded-full blur-xs group-hover:bg-ember/10 transition-colors" />
              <h3 className="font-display text-xl text-bone mb-2">Art Expo</h3>
              <p className="text-bone-dim text-sm">Los Angeles, CA • August 5-8</p>
              <p className="text-ember text-sm font-medium mt-2">View Details</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Role Application Section */}
      <section className="py-24 px-6 lg:px-10 bg-ink-soft">
        <div className="max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="font-display text-3xl sm:text-4xl text-bone mb-4">
              Apply for a Role
            </h2>
            <p className="text-bone-dim text-base">
              Join as an organizer or sponsor and start partnering
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto">
            {/* Organizer Application */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="rounded-2xl border border-ink-line bg-ink-soft p-8 hover:border-ember/40 transition-colors group-hover:border-ember/60"
            >
              <div className="w-16 h-16 rounded-2xl bg-ember/5 mb-6 flex items-center justify-center mx-auto group-hover:bg-ember/10 transition-colors">
                <svg className="w-8 h-8 text-ember" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3v2h2v.6a2 2 0 0 0 2 1.8h8a2 2 0 0 0 2-1.8v.6h2V3zm16-3h-2v23h-8v-5.1a2.1 2.1 0 0 0-.5-1.2h-3a2.1 2.1 0 0 0-.5 1.2v5.1h-2V3zM8 5.6a1.1 1.1 0 0 1 2.2 0l6.4 3.6a1.1 1.1 0 0 1 0 2.2l-6.4 3.6a1.1 1.1 0 0 1-2.2 0l-6.4-3.6a1.1 1.1 0 0 1 0-2.2l6.4-3.6z"></path>
                </svg>
              </div>
              <h3 className="font-display text-2xl text-bone mb-4 text-center">Organizer</h3>
              <p className="text-bone-dim text-sm leading-relaxed mb-6">
                List your events, specify sponsorship tiers, and let verified sponsors apply directly to support your vision. Take control of your event partnerships.
              </p>
              <div className="space-y-3">
                <button
                  className="w-full rounded-full bg-ember px-8 py-3 font-medium text-ink transition-colors hover:bg-ember-soft shadow-lg shadow-ember/20"
                >
                  Apply as Organizer
                </button>
                <p className="text-xs text-bone-dim">
                  Publish your events and attract verified sponsors
                </p>
              </div>
            </motion.div>

            {/* Sponsor Application */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="rounded-2xl border border-ink-line bg-ink-soft p-8 hover:border-ember/40 transition-colors group-hover:border-ember/60"
            >
              <div className="w-16 h-16 rounded-2xl bg-ember/5 mb-6 flex items-center justify-center mx-auto group-hover:bg-ember/10 transition-colors">
                <svg className="w-8 h-8 text-ember" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M9 9l3 3l9 -6l-3 3l-9 -6z"></path>
                </svg>
              </div>
              <h3 className="font-display text-2xl text-bone mb-4 text-center">Sponsor</h3>
              <p className="text-bone-dim text-sm leading-relaxed mb-6">
                Browse curated events and request sponsor access for experiences that align with your brand values.
              </p>
              <div className="space-y-3">
                <button
                  className="w-full rounded-full bg-ember px-8 py-3 font-medium text-ink transition-colors hover:bg-ember-soft shadow-lg shadow-ember/20"
                >
                  Apply as Sponsor
                </button>
                <p className="text-xs text-bone-dim">
                  Discover and back high-impact events
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}