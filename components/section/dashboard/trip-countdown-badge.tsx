"use client";

import { useEffect, useState } from "react";
import { getCountdownLabel } from "@/lib/format";

interface TripCountdownBadgeProps {
  startDateIso: string;
  endDateIso: string;
}

export function TripCountdownBadge({
  startDateIso,
  endDateIso,
}: TripCountdownBadgeProps) {
  const [countdown, setCountdown] = useState<{
    badge: string;
    sublabel: string;
  } | null>(null);

  useEffect(() => {
    const start = new Date(startDateIso);
    const end = new Date(endDateIso);
    setCountdown(getCountdownLabel(start, end, new Date()));
  }, [startDateIso, endDateIso]);

  if (!countdown) {
    return (
      <div className="inline-flex items-center gap-2 h-6">
        <span className="inline-block w-12 h-5 rounded-full bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2">
      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 tracking-tight">
        {countdown.badge}
      </span>
      <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
        {countdown.sublabel}
      </span>
    </div>
  );
}
