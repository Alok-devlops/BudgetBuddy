import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Menu,
  Wallet,
  LayoutGrid,
  Sparkles,
  ArrowLeftRight,
  BarChart3,
  Settings,
  ChevronRight,
  X,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent, SheetTrigger, SheetClose, SheetTitle } from "@/components/ui/sheet";

interface MobileHeaderProps {
  title?: string;
}

const navItems = [
  { label: "Dashboard", to: "/", icon: LayoutGrid },
  { label: "AI Assistant", to: "/assistant", icon: Sparkles },
  { label: "Transactions", to: "/transactions", icon: ArrowLeftRight },
  { label: "Analytics", to: "/analytics", icon: BarChart3 },
  { label: "Budgets", to: "/budgets", icon: Wallet },
  { label: "Settings", to: "/settings", icon: Settings },
];

export function MobileHeader({ title = "Dashboard" }: MobileHeaderProps) {
  const [open, setOpen] = useState(false);
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  const isItemActive = (to: string) => {
    if (to === "/") {
      return currentPath === "/";
    }
    return currentPath.startsWith(to);
  };

  return (
    <header
      className="md:hidden sticky top-0 z-30 h-16 w-full bg-sidebar/95 backdrop-blur-md border-b border-border/60 px-4 flex items-center justify-between"
      data-node-id="2:273"
      data-name="Mobile navigation"
    >
      {/* Left: Menu Trigger & Page Title */}
      <div className="flex items-center gap-3">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <button
              type="button"
              aria-label="Open navigation menu"
              className="size-10 rounded-[10px] flex items-center justify-center text-foreground hover:bg-card transition-colors -ml-1.5 cursor-pointer"
              data-node-id="2:276"
              data-name="menu icon"
            >
              <Menu className="size-[22px]" />
            </button>
          </SheetTrigger>

          <SheetContent
            side="left"
            className="w-[280px] sm:w-[320px] bg-sidebar border-r border-border p-5 flex flex-col justify-between"
          >
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <div>
              {/* Header / Brand */}
              <div className="flex items-center justify-between pb-4 border-b border-border/50">
                <Link
                  to="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <div className="size-8 rounded-[9px] bg-emerald grid place-items-center text-canvas shadow-xs">
                    <Wallet className="size-4 text-canvas stroke-[2.2]" />
                  </div>
                  <span className="text-[17px] font-semibold text-foreground tracking-tight">
                    BudgetBuddy
                  </span>
                </Link>
                <SheetClose asChild>
                  <button
                    type="button"
                    aria-label="Close menu"
                    className="size-8 rounded-lg flex items-center justify-center text-text-secondary hover:text-foreground hover:bg-card transition-colors"
                  >
                    <X className="size-4" />
                  </button>
                </SheetClose>
              </div>

              {/* Tagline */}
              <div className="mt-5 mb-2 text-[9px] font-semibold tracking-wider text-text-secondary uppercase px-2">
                YOUR MONEY, IN FOCUS
              </div>

              {/* Navigation Links */}
              <nav className="flex flex-col gap-1 mt-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isItemActive(item.to);

                  return (
                    <Link
                      key={item.label}
                      to={item.to as any}
                      onClick={() => setOpen(false)}
                      className={[
                        "h-11 rounded-[12px] px-3.5 flex items-center justify-between text-[13px] transition-all",
                        active
                          ? "bg-surface-accent text-emerald font-semibold"
                          : "text-text-secondary font-medium hover:text-foreground hover:bg-card/70",
                      ].join(" ")}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={["size-4.5 shrink-0", active ? "text-emerald" : "text-text-secondary"].join(" ")} />
                        <span>{item.label}</span>
                      </div>
                      {active && <span className="size-1.5 rounded-full bg-emerald" />}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Profile footer inside drawer */}
            <div className="pt-4 border-t border-border">
              <Link
                to={"/settings" as any}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between p-2 rounded-xl hover:bg-card transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar className="size-9 rounded-full border border-border shrink-0">
                    <AvatarImage src="/avatar.png" alt="Ananya Sharma" />
                    <AvatarFallback className="bg-surface-elevated text-text-primary text-xs font-semibold">
                      AS
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="text-[12px] font-semibold text-foreground truncate">
                      Ananya Sharma
                    </p>
                    <p className="text-[10px] text-text-secondary truncate">
                      Personal account
                    </p>
                  </div>
                </div>
                <ChevronRight className="size-4 text-text-secondary shrink-0" />
              </Link>
            </div>
          </SheetContent>
        </Sheet>

        {/* Title */}
        <h1
          className="text-[18px] font-semibold text-foreground tracking-tight select-none"
          data-node-id="2:278"
        >
          {title}
        </h1>
      </div>

      {/* Right: User Avatar linking to Settings */}
      <Link
        to={"/settings" as any}
        aria-label="Go to settings"
        className="size-9 rounded-full overflow-hidden border border-border hover:border-emerald/50 transition-colors"
        data-node-id="2:279"
        data-name="Profile / Avatar"
      >
        <Avatar className="size-full">
          <AvatarImage src="/avatar.png" alt="Ananya Sharma" />
          <AvatarFallback className="bg-surface-elevated text-text-primary text-xs font-semibold">
            AS
          </AvatarFallback>
        </Avatar>
      </Link>
    </header>
  );
}
