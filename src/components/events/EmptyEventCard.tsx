"use client";

import { Plus } from "lucide-react";
import Reveal from "@/components/animations/Reveal";

export default function EmptyEventCard({ index = 0 }: { index?: number }) {
  return (
    <Reveal delay={(index % 3) * 0.08}>
      <div className="group relative flex h-[420px] flex-col items-center justify-center rounded-2xl border border-dashed border-ink-line bg-ink-soft/50 p-6 transition-all duration-300 hover:border-ember/30">
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-ink-line bg-ink-soft text-bone-dim transition-colors group-hover:border-ember/50 group-hover:text-ember">
            <Plus size={24} />
          </div>
          <h3 className="font-display text-xl text-bone-dim group-hover:text-bone transition-colors">
            Listing coming soon
          </h3>
          <p className="mt-2 max-w-[200px] text-sm text-bone-dim/60">
            This slot is waiting for the next big event in Mumbai.
          </p>
        </div>

        {/* Decorative skeleton elements */}
        <div className="absolute inset-x-6 bottom-6 space-y-4">
          <div className="h-1 rounded-full bg-ink-line/30" />
          <div className="flex justify-between">
            <div className="h-3 w-24 rounded bg-ink-line/20" />
            <div className="h-3 w-12 rounded bg-ink-line/20" />
          </div>
        </div>
      </div>
    </Reveal>
  );
}
