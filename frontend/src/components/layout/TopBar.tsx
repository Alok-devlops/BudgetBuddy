import { Search, Bell } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface TopBarProps {
  title?: string;
  onSearchChange?: (val: string) => void;
  searchValue?: string;
}

export function TopBar({ title = "Dashboard", onSearchChange, searchValue }: TopBarProps) {
  return (
    <header
      className="hidden md:flex h-[82px] shrink-0 border-b border-border/50 bg-sidebar/80 backdrop-blur-md px-6 lg:px-9 items-center justify-between sticky top-0 z-10 w-full"
      data-node-id="2:261"
      data-name="Top navigation"
    >
      {/* Dynamic Page Title (Figma: 2:262) */}
      <h1
        className="text-[17px] sm:text-[19px] font-semibold text-foreground tracking-tight"
        data-node-id="2:262"
      >
        {title}
      </h1>

      {/* Right Controls: Search, Notifications, Avatar */}
      <div className="flex items-center gap-3 sm:gap-4 lg:gap-6">
        {/* Search Input (Figma: 2:146) */}
        <div
          className="relative hidden sm:flex items-center w-[180px] md:w-[220px] lg:w-[280px] h-[44px] rounded-[12px] bg-card border border-border px-3.5 text-text-secondary focus-within:border-emerald/70 focus-within:ring-1 focus-within:ring-emerald/40 transition-all"
          data-node-id="2:146"
          data-name="Input / Search"
        >
          <Search className="size-4 shrink-0 text-text-secondary" />
          <input
            type="text"
            value={searchValue ?? ""}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Search transactions…"
            className="w-full bg-transparent ml-2 text-[13px] text-foreground placeholder:text-text-secondary outline-none"
          />
        </div>

        {/* Bell Notification Icon (Figma: 2:268) */}
        <button
          type="button"
          aria-label="Notifications"
          className="size-10 rounded-[12px] flex items-center justify-center text-text-secondary hover:text-foreground hover:bg-card transition-colors relative"
          data-node-id="2:268"
          data-name="bell icon"
        >
          <Bell className="size-5" />
          <span className="absolute top-2.5 right-2.5 size-1.5 rounded-full bg-emerald" />
        </button>

        {/* Profile Avatar (Figma: 2:270) */}
        <div data-node-id="2:270" data-name="Profile / Avatar">
          <Avatar className="size-10 rounded-full border border-border cursor-pointer hover:border-emerald/50 transition-colors">
            <AvatarImage src="/avatar.png" alt="Ananya Sharma" />
            <AvatarFallback className="bg-surface-elevated text-text-primary text-xs font-semibold">
              AS
            </AvatarFallback>
          </Avatar>
        </div>
      </div>
    </header>
  );
}
