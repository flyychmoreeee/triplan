"use client";

import { Moon, Sun } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

type Theme = "light" | "dark";

const STORAGE_KEY = "triplan-theme";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
}

interface ThemeToggleProps {
  variant?: "icon" | "sidebar";
}

export function ThemeToggle({ variant = "icon" }: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: Theme = prev === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in private mode
      }
      return next;
    });
  }, []);

  const isDark = theme === "dark";
  const label = isDark ? "Mode Terang" : "Mode Gelap";

  if (variant === "sidebar") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={label}
        className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100/80 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:bg-zinc-800/80 transition-colors cursor-pointer"
      >
        {isDark ? (
          <Sun className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} />
        ) : (
          <Moon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} />
        )}
        <span>{theme ? label : "Tema"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      className="flex items-center justify-center w-10 h-10 rounded-xl text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
    >
      {isDark ? (
        <Sun className="w-5 h-5" strokeWidth={1.8} />
      ) : (
        <Moon className="w-5 h-5" strokeWidth={1.8} />
      )}
    </button>
  );
}
