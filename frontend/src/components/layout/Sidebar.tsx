import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutGrid,
  Sparkles,
  ArrowLeftRight,
  BarChart3,
  Wallet,
  Settings,
  ChevronDown,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { label: "Dashboard", to: "/", icon: LayoutGrid },
  { label: "AI Assistant", to: "/assistant", icon: Sparkles },
  { label: "Transactions", to: "/transactions", icon: ArrowLeftRight },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
  { label: "Budgets", to: "/budgets", icon: Wallet },
  { label: "Settings", to: "/settings", icon: Settings },
];

export function Sidebar() {
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  const isItemActive = (to: string) => {
    if (to === "/") {
      return currentPath === "/";
    }
    return currentPath.startsWith(to);
  };

  return (
    <aside
      className="hidden md:flex fixed top-0 left-0 bottom-0 w-[232px] h-screen flex-col bg-sidebar border-r border-border p-[18px] select-none z-20 overflow-y-auto overflow-x-hidden"
      data-node-id="2:218"
      data-name="Sidebar"
    >
      {/* Brand Mark (Figma: 2:219 - 2:223) */}
      <Link to="/" className="flex items-center gap-2.5 px-1.5 pt-2 pb-1 group">
        <div
          className="size-[34px] rounded-[10px] bg-emerald grid place-items-center text-canvas shadow-sm transition-transform group-hover:scale-105"
          data-node-id="2:219"
        >
          <Wallet className="size-5 text-canvas stroke-[2.2]" />
        </div>
        <span
          className="text-[18px] font-semibold text-foreground tracking-tight font-sans"
          data-node-id="2:223"
        >
          BudgetBuddy
        </span>
      </Link>

      {/* Tagline (Figma: 2:224) */}
      <div
        className="px-1.5 mt-6 mb-2 text-[9px] font-semibold tracking-wider text-text-secondary uppercase"
        data-node-id="2:224"
      >
        YOUR MONEY, IN FOCUS
      </div>

      {/* Navigation Links (Figma: 2:225 - 2:248) */}
      <nav className="flex flex-col gap-1 mt-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.to);

          return (
            <Link
              key={item.label}
              to={item.to as any}
              className={[
                "w-[196px] h-[46px] rounded-[12px] px-3.5 flex items-center gap-3 text-[13px] transition-all",
                active
                  ? "bg-surface-accent text-emerald font-semibold shadow-xs"
                  : "text-text-secondary font-medium hover:text-foreground hover:bg-card/70",
              ].join(" ")}
              data-name={active ? "Active navigation" : undefined}
            >
              <Icon className={["size-5 shrink-0", active ? "text-emerald" : "text-text-secondary"].join(" ")} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Promotional AI Helper Card (Figma: 2:249 - 2:254) */}
      <div
        className="w-[196px] rounded-[14px] bg-surface-accent p-4 text-emerald flex flex-col gap-2 mt-auto border border-emerald/10 shadow-xs"
        data-node-id="2:249"
        data-name="AI helper"
      >
        <div className="size-5 text-emerald" data-node-id="2:250">
          <Sparkles className="size-5 text-emerald stroke-[2.2]" />
        </div>
        <p className="text-[13px] font-semibold text-emerald leading-tight" data-node-id="2:252">
          Less admin. More life.
        </p>
        <p className="text-[11px] text-emerald/90 leading-snug" data-node-id="2:253">
          Tell Buddy what you spent.
          <br />
          I’ll take care of the rest.
        </p>
        <Link
          to={"/assistant" as any}
          className="text-[11px] font-semibold text-emerald hover:underline inline-flex items-center gap-1 pt-1"
          data-node-id="2:254"
        >
          Meet your assistant →
        </Link>
      </div>

      {/* Profile Divider (Figma: 2:255) */}
      <div className="h-px w-[196px] bg-border my-3" data-node-id="2:255" />

      {/* User Profile Footer (Figma: 2:256 - 2:259) */}
      <div
        className="flex items-center justify-between w-[196px] px-1 py-1 group cursor-pointer"
        data-node-id="2:256"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar className="size-10 rounded-full border border-border shrink-0">
            <AvatarImage src="/avatar.png" alt="Ananya Sharma" />
            <AvatarFallback className="bg-surface-elevated text-text-primary text-xs font-semibold">
              AS
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold text-foreground truncate" data-node-id="2:257">
              Ananya Sharma
            </p>
            <p className="text-[10px] text-text-secondary truncate" data-node-id="2:258">
              Personal account
            </p>
          </div>
        </div>
        <ChevronDown className="size-3.5 text-text-secondary shrink-0 group-hover:text-foreground transition-colors" />
      </div>
    </aside>
  );
}
