import { type ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { TopBar } from "@/components/layout/TopBar";
import { MobileHeader } from "@/components/layout/MobileHeader";
import { BottomNav } from "@/components/layout/BottomNav";

interface AppShellProps {
  title?: string;
  children: ReactNode;
}

export function AppShell({ title = "Dashboard", children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-canvas text-foreground flex flex-col antialiased">
      {/* Desktop Fixed Sidebar (232px) — hidden on mobile */}
      <Sidebar />

      {/* Main Content Column (offset by sidebar width on desktop) */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-[232px]">
        {/* Mobile Header (< 768px) */}
        <MobileHeader title={title} />

        {/* Desktop TopBar (>= 768px, 82px) */}
        <TopBar title={title} />

        {/* Main View Area */}
        <main className="flex-1 px-4.5 py-5 pb-28 md:p-6 lg:p-9 max-w-[1208px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (< 768px, fixed bottom) */}
      <BottomNav />
    </div>
  );
}
