import type { RundownEntry } from "@/types/rundown";

export interface RundownDayGroup {
  date: string;
  dayNumber: number;
  heading: string;
  shortLabel: string;
  items: RundownEntry[];
}

function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDayHeading(isoDate: string, dayNumber: number): string {
  const date = parseLocalDate(isoDate);
  const formatted = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
  return `Hari ${dayNumber} · ${formatted}`;
}

export function formatShortDayLabel(isoDate: string, dayNumber: number): string {
  const date = parseLocalDate(isoDate);
  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
  }).format(date);
  return `Hari ${dayNumber} (${formatted})`;
}

export function groupRundownByDay(items: RundownEntry[]): RundownDayGroup[] {
  const sorted = [...items].sort((a, b) => {
    const dateCompare = a.date.localeCompare(b.date);
    if (dateCompare !== 0) return dateCompare;
    return a.startTime.localeCompare(b.startTime);
  });

  const map = new Map<string, RundownEntry[]>();
  for (const item of sorted) {
    const existing = map.get(item.date);
    if (existing) {
      existing.push(item);
    } else {
      map.set(item.date, [item]);
    }
  }

  return Array.from(map.entries()).map(([date, dayItems], idx) => {
    const dayNumber = idx + 1;
    return {
      date,
      dayNumber,
      heading: formatDayHeading(date, dayNumber),
      shortLabel: formatShortDayLabel(date, dayNumber),
      items: dayItems,
    };
  });
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

/**
 * Mendeteksi kegiatan pada hari yang sama yang waktunya saling tumpang tindih.
 */
export function findConflictingRundownIds(
  items: RundownEntry[]
): Set<number> {
  const conflicts = new Set<number>();
  const groups = groupRundownByDay(items);

  for (const group of groups) {
    const list = group.items;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];

        const startA = toMinutes(a.startTime);
        const endA = a.endTime ? toMinutes(a.endTime) : startA + 1;
        const startB = toMinutes(b.startTime);
        const endB = b.endTime ? toMinutes(b.endTime) : startB + 1;

        if (startA < endB && startB < endA) {
          conflicts.add(a.id);
          conflicts.add(b.id);
        }
      }
    }
  }

  return conflicts;
}
