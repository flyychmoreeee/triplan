"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass } from "lucide-react";
import { SETTINGS_NAV_ITEM, isNavItemActive } from "@/lib/navigation";

export function MobileHeader() {
  const pathname = usePathname();
  const SettingsIcon = SETTINGS_NAV_ITEM.icon;
  const isSettingsActive = isNavItemActive(pathname, SETTINGS_NAV_ITEM.href);

  return (
    <header className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-zinc-200/70">
      <div className="flex items-center justify-between px-4 h-14">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="text-[15px] font-semibold tracking-tight text-zinc-950">
            Triplan
          </span>
        </Link>

        <Link
          href={SETTINGS_NAV_ITEM.href}
          aria-label={SETTINGS_NAV_ITEM.label}
          className={`flex items-center justify-center w-10 h-10 rounded-xl transition-colors ${
            isSettingsActive
              ? "bg-zinc-950 text-white"
              : "text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100"
          }`}
        >
          <SettingsIcon className="w-5 h-5" strokeWidth={1.8} />
        </Link>
      </div>
    </header>
  );
}
