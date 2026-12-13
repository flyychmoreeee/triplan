export function formatRupiah(amount: number): string {
  const absFormatted = new Intl.NumberFormat("id-ID").format(Math.abs(amount));
  const prefix = amount < 0 ? "-Rp " : "Rp ";
  return `${prefix}${absFormatted}`;
}

export function formatRupiahInput(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  return new Intl.NumberFormat("id-ID").format(Number(digits));
}

export function parseRupiahInput(value: string): number {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

export function formatIsoDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  return formatShortDate(new Date(year, month - 1, day));
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateRange(startDate: Date, endDate: Date): string {
  const sameMonth =
    startDate.getMonth() === endDate.getMonth() &&
    startDate.getFullYear() === endDate.getFullYear();

  if (sameMonth) {
    const startDay = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
    }).format(startDate);
    const endFormatted = formatShortDate(endDate);
    return `${startDay}–${endFormatted}`;
  }

  return `${formatShortDate(startDate)} – ${formatShortDate(endDate)}`;
}

export function getCountdownLabel(
  startDate: Date,
  endDate: Date,
  now: Date
): { badge: string; sublabel: string } {
  const startOfDay = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const msPerDay = 1000 * 60 * 60 * 24;

  const diffToStart = Math.round(
    (startOfDay(startDate) - startOfDay(now)) / msPerDay
  );
  const diffToEnd = Math.round(
    (startOfDay(endDate) - startOfDay(now)) / msPerDay
  );

  if (diffToStart > 0) {
    return { badge: `H-${diffToStart}`, sublabel: `${diffToStart} hari lagi` };
  }
  if (diffToEnd >= 0) {
    return { badge: "Berlangsung", sublabel: "Selamat berlibur!" };
  }
  return { badge: "Selesai", sublabel: "Liburan telah berakhir" };
}
