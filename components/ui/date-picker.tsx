"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { formatIsoDate } from "@/lib/format";

interface DatePickerProps {
  id?: string;
  value: string; // YYYY-MM-DD
  onChange: (value: string) => void;
  min?: string;
  placeholder?: string;
  ariaLabel?: string;
}

interface PopoverCoords {
  top: number;
  left: number;
  openUpward: boolean;
}

const DAY_HEADERS = ["Sn", "Sl", "Rb", "Km", "Jm", "Sb", "Mg"] as const;

const MONTH_NAMES = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

function parseIso(iso: string): { y: number; m: number; d: number } | null {
  const parts = iso.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return { y: parts[0], m: parts[1] - 1, d: parts[2] };
}

function toIso(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function DatePicker({
  id,
  value,
  onChange,
  min,
  placeholder = "Pilih tanggal",
  ariaLabel,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const initialParsed = parseIso(value);
  const [viewYear, setViewYear] = useState<number>(initialParsed?.y ?? 2026);
  const [viewMonth, setViewMonth] = useState<number>(initialParsed?.m ?? 11);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const popoverWidth = 288;
    const popoverHeight = 320;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < popoverHeight && rect.top > spaceBelow;
    const clampedLeft = Math.min(
      Math.max(12, rect.left),
      window.innerWidth - popoverWidth - 12
    );

    setCoords({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: clampedLeft,
      openUpward,
    });
  };

  useEffect(() => {
    if (!open) return;

    const parsed = parseIso(value);
    if (parsed) {
      setViewYear(parsed.y);
      setViewMonth(parsed.m);
    } else {
      const now = new Date();
      setViewYear(now.getFullYear());
      setViewMonth(now.getMonth());
    }

    updatePosition();

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };

    const handleReposition = () => updatePosition();

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [open, value]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  // Convert Sunday=0..Saturday=6 to Monday=0..Sunday=6
  const leadingEmptyDays = (firstDayOfMonth + 6) % 7;
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handleSelectToday = () => {
    const now = new Date();
    const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());
    if (min && todayIso < min) return;
    onChange(todayIso);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border text-sm text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          open
            ? "border-zinc-400 dark:border-zinc-600 ring-2 ring-zinc-900/10 dark:ring-zinc-100/10"
            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
        }`}
      >
        <span
          className={`truncate tabular-nums ${
            value
              ? "text-zinc-950 dark:text-zinc-50 font-medium"
              : "text-zinc-400 dark:text-zinc-500"
          }`}
        >
          {value ? formatIsoDate(value) : placeholder}
        </span>

        <Calendar
          className="w-4 h-4 text-zinc-400 shrink-0"
          strokeWidth={1.8}
        />
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Pilih tanggal"
            style={{
              position: "fixed",
              left: `${coords.left}px`,
              width: "288px",
              ...(coords.openUpward
                ? { bottom: `${window.innerHeight - coords.top}px` }
                : { top: `${coords.top}px` }),
            }}
            className="z-[70] bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-2xl shadow-xl shadow-zinc-950/10 dark:shadow-black/50 p-3.5"
          >
            {/* Header Bulan & Tahun */}
            <div className="flex items-center justify-between mb-3">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Bulan sebelumnya"
                className="flex items-center justify-center w-8 h-8 rounded-xl text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" strokeWidth={2} />
              </button>

              <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </span>

              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Bulan berikutnya"
                className="flex items-center justify-center w-8 h-8 rounded-xl text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" strokeWidth={2} />
              </button>
            </div>

            {/* Header Hari */}
            <div className="grid grid-cols-7 mb-1">
              {DAY_HEADERS.map((day) => (
                <span
                  key={day}
                  className="text-center text-[11px] font-medium text-zinc-400 dark:text-zinc-500 py-1"
                >
                  {day}
                </span>
              ))}
            </div>

            {/* Grid Tanggal */}
            <div className="grid grid-cols-7 gap-0.5">
              {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
                <span key={`empty-${idx}`} className="h-8" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1;
                const iso = toIso(viewYear, viewMonth, day);
                const selected = value === iso;
                const disabled = Boolean(min && iso < min);

                return (
                  <button
                    key={iso}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      onChange(iso);
                      setOpen(false);
                    }}
                    className={`h-8 w-full rounded-xl text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                      selected
                        ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-semibold"
                        : disabled
                          ? "text-zinc-300 dark:text-zinc-700 cursor-not-allowed"
                          : "text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Footer cepat */}
            <div className="mt-3 pt-2.5 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
              <button
                type="button"
                onClick={handleSelectToday}
                className="text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-zinc-50 transition-colors cursor-pointer"
              >
                Hari ini
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
