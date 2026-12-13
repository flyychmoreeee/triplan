"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass } from "lucide-react";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SETTINGS_NAV_ITEM, isNavItemActive } from "@/lib/navigation";

export function MobileHeader() {
  const pathname = usePathname();
  const SettingsIcon = SETTINGS_NAV_ITEM.icon;
  const isSettingsActive = isNavItemActive(pathname, SETTINGS_NAV_ITEM.href);

  return (
    <header className="lg:hidden sticky top-0 z-30 bg-white/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200/70 dark:border-zinc-800/70 transition-colors">
      <div className="flex items-center justify-between px-4 h-14">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-zinc-950 text-white dark:bg-white dark:text-zinc-950">
            <Compass className="w-4 h-4" strokeWidth={2} />
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Triplan
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <ThemeToggle variant="icon" />
          <Link
            href={SETTINGS_NAV_ITEM.href}
            aria-label={SETTINGS_NAV_ITEM.label}
            className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors ${
              isSettingsActive
                ? "bg-zinc-950 text-white dark:bg-white dark:text-zinc-950"
                : "text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-50 dark:hover:bg-zinc-800"
            }`}
          >
            <SettingsIcon className="w-5 h-5" strokeWidth={1.8} />
          </Link>
        </div>
      </div>
    </header>
  );
}
