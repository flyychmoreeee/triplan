"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  MAIN_NAV_ITEMS,
  SETTINGS_NAV_ITEM,
  isNavItemActive,
} from "@/lib/navigation";

export function Sidebar() {
  const pathname = usePathname();
  const SettingsIcon = SETTINGS_NAV_ITEM.icon;
  const isSettingsActive = isNavItemActive(pathname, SETTINGS_NAV_ITEM.href);

  return (
    <aside
      aria-label="Navigasi utama"
      className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 bg-white dark:bg-zinc-950 border-r border-zinc-200/80 dark:border-zinc-800/80 z-30 transition-colors"
    >
      <div className="flex items-center gap-3 px-6 h-16 border-b border-zinc-100 dark:border-zinc-900">
        <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
          <Compass className="w-4 h-4" strokeWidth={2} />
        </div>
        <div className="leading-tight">
          <span className="text-base font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Triplan
          </span>
          <p className="text-[11px] text-zinc-400 dark:text-zinc-500">
            Liburan Kelas
          </p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {MAIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs"
                  : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100/80 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:bg-zinc-800/80"
              }`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-zinc-100 dark:border-zinc-900 space-y-1">
        <ThemeToggle variant="sidebar" />
        <Link
          href={SETTINGS_NAV_ITEM.href}
          aria-current={isSettingsActive ? "page" : undefined}
          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
            isSettingsActive
              ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 shadow-xs"
              : "text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100/80 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:bg-zinc-800/80"
          }`}
        >
          <SettingsIcon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.8} />
          <span>{SETTINGS_NAV_ITEM.label}</span>
        </Link>
      </div>
    </aside>
  );
}
