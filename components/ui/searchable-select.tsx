"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

interface SearchableSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  searchable?: boolean;
  allowEmpty?: boolean;
  emptyLabel?: string;
  ariaLabel?: string;
  className?: string;
}

interface PopoverCoords {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
}

export function SearchableSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "Pilih opsi...",
  searchPlaceholder = "Cari...",
  searchable = true,
  allowEmpty = false,
  emptyLabel = "Tidak dipilih",
  ariaLabel,
  className = "",
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [coords, setCoords] = useState<PopoverCoords | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (o) =>
        o.label.toLowerCase().includes(q) ||
        (o.hint && o.hint.toLowerCase().includes(q))
    );
  }, [options, query]);

  const updatePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = 280;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight && rect.top > spaceBelow;

    setCoords({
      top: openUpward ? rect.top - 6 : rect.bottom + 6,
      left: rect.left,
      width: rect.width,
      openUpward,
    });
  };

  useEffect(() => {
    if (!open) return;

    updatePosition();
    if (searchable) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }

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
  }, [open, searchable]);

  const handleSelect = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
    setQuery("");
  };

  return (
    <div className={`relative ${className}`}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        onClick={() => {
          setQuery("");
          setOpen((prev) => !prev);
        }}
        className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-zinc-50/70 dark:bg-zinc-950 border text-sm text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          open
            ? "border-zinc-400 dark:border-zinc-600 ring-2 ring-zinc-900/10 dark:ring-zinc-100/10"
            : "border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
        }`}
      >
        <span
          className={`truncate ${
            selectedOption
              ? "text-zinc-950 dark:text-zinc-50 font-medium"
              : "text-zinc-400 dark:text-zinc-500"
          }`}
        >
          {selectedOption ? (
            <>
              {selectedOption.label}
              {selectedOption.hint && (
                <span className="ml-1.5 text-xs font-normal text-zinc-400 dark:text-zinc-500">
                  ({selectedOption.hint})
                </span>
              )}
            </>
          ) : (
            placeholder
          )}
        </span>

        <ChevronDown
          className={`w-4 h-4 text-zinc-400 shrink-0 transition-transform duration-150 ${
            open ? "rotate-180 text-zinc-700 dark:text-zinc-200" : ""
          }`}
          strokeWidth={1.8}
        />
      </button>

      {open &&
        coords &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            role="listbox"
            style={{
              position: "fixed",
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              ...(coords.openUpward
                ? { bottom: `${window.innerHeight - coords.top}px` }
                : { top: `${coords.top}px` }),
            }}
            className="z-[70] bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800 rounded-2xl shadow-xl shadow-zinc-950/10 dark:shadow-black/50 overflow-hidden"
          >
            {searchable && (
              <div className="p-2 border-b border-zinc-100 dark:border-zinc-800/80">
                <div className="relative flex items-center">
                  <Search
                    className="w-3.5 h-3.5 text-zinc-400 absolute left-3 pointer-events-none"
                    strokeWidth={2}
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={searchPlaceholder}
                    className="w-full h-9 pl-8 pr-8 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200/80 dark:border-zinc-800 text-xs text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-400 dark:focus:border-zinc-600"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery("")}
                      aria-label="Hapus pencarian"
                      className="absolute right-2 p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="max-h-56 overflow-y-auto p-1.5 space-y-0.5">
              {allowEmpty && !query && (
                <button
                  type="button"
                  role="option"
                  aria-selected={value === ""}
                  onClick={() => handleSelect("")}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs text-left transition-colors cursor-pointer ${
                    value === ""
                      ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 font-medium"
                      : "text-zinc-500 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800/60"
                  }`}
                >
                  <span>{emptyLabel}</span>
                  {value === "" && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              )}

              {filteredOptions.length === 0 ? (
                <p className="py-5 text-center text-xs text-zinc-400 dark:text-zinc-500">
                  Tidak ada opsi yang cocok.
                </p>
              ) : (
                filteredOptions.map((option) => {
                  const selected = option.value === value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleSelect(option.value)}
                      className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-sm text-left transition-colors cursor-pointer ${
                        selected
                          ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 font-medium"
                          : "text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                      }`}
                    >
                      <span className="truncate">
                        {option.label}
                        {option.hint && (
                          <span
                            className={`ml-1.5 text-xs ${
                              selected
                                ? "opacity-70"
                                : "text-zinc-400 dark:text-zinc-500"
                            }`}
                          >
                            ({option.hint})
                          </span>
                        )}
                      </span>
                      {selected && (
                        <Check className="w-4 h-4 shrink-0" strokeWidth={2.2} />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
