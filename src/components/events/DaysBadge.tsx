"use client";

import { daysUntil } from "@/lib/utils/format";

export default function DaysBadge({ date }: { date: string }) {
  const days = daysUntil(date);
  return <>{days > 0 ? `in ${days} days` : "running"}</>;
}
