import type { LucideIcon } from "lucide-react";
import {
  CalendarDays,
  Gamepad2,
  Home,
  Settings,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const MAIN_NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/keuangan", label: "Keuangan", icon: Wallet },
  { href: "/konsumsi", label: "Konsumsi", icon: UtensilsCrossed },
  { href: "/rundown", label: "Rundown", icon: CalendarDays },
  { href: "/games", label: "Games", icon: Gamepad2 },
] as const;

export const SETTINGS_NAV_ITEM: NavItem = {
  href: "/pengaturan",
  label: "Pengaturan",
  icon: Settings,
};

export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
