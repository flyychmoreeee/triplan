"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV_ITEMS, isNavItemActive } from "@/lib/navigation";

export function BottomBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi bawah"
      className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-t border-zinc-200/80 dark:border-zinc-800/80 pb-[env(safe-area-inset-bottom)] transition-colors"
    >
      <div className="grid grid-cols-5 max-w-lg mx-auto px-1">
        {MAIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative flex flex-col items-center justify-center gap-1 py-2.5 min-h-[58px] transition-colors ${
                active
                  ? "text-zinc-950 dark:text-zinc-50"
                  : "text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-300"
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-zinc-950 dark:bg-white"
                />
              )}
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.75} />
              <span
                className={`text-[11px] leading-none ${
                  active ? "font-semibold" : "font-medium"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
