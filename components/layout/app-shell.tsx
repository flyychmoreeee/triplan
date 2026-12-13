import type { ReactNode } from "react";
import { BottomBar } from "./bottom-bar";
import { MobileHeader } from "./mobile-header";
import { Sidebar } from "./sidebar";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-zinc-950 text-zinc-950 dark:text-zinc-50 transition-colors">
      <Sidebar />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <MobileHeader />

        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-24 lg:py-8">
          {children}
        </main>
      </div>

      <BottomBar />
    </div>
  );
}
