import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutGrid, Sparkles, ArrowLeftRight, BarChart3, Wallet } from "lucide-react";

interface BottomNavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const bottomNavItems: BottomNavItem[] = [
  { label: "Home", to: "/", icon: LayoutGrid },
  { label: "Buddy", to: "/assistant", icon: Sparkles },
  { label: "Activity", to: "/transactions", icon: ArrowLeftRight },
  { label: "Insights", to: "/analytics", icon: BarChart3 },
  { label: "Budgets", to: "/budgets", icon: Wallet },
];

export function BottomNav() {
  const currentPath = useRouterState({ select: (s) => s.location.pathname });

  const isItemActive = (to: string) => {
    if (to === "/") {
      return currentPath === "/";
    }
    return currentPath.startsWith(to);
  };

  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-sidebar/95 backdrop-blur-md border-t border-border/60 px-2 pt-2 select-none"
      style={{ paddingBottom: "max(env(safe-area-inset-bottom, 0px), 8px)" }}
      data-node-id="2:281"
      data-name="Bottom navigation"
    >
      <div className="grid grid-cols-5 items-center justify-items-center max-w-md mx-auto">
        {bottomNavItems.map((item) => {
          const Icon = item.icon;
          const active = isItemActive(item.to);

          return (
            <Link
              key={item.label}
              to={item.to as any}
              className={[
                "flex flex-col items-center justify-center gap-1 w-full py-1.5 px-1 rounded-xl transition-colors cursor-pointer",
                active
                  ? "text-emerald"
                  : "text-text-secondary hover:text-foreground",
              ].join(" ")}
            >
              <Icon
                className={[
                  "size-[22px] transition-transform",
                  active ? "text-emerald scale-105 stroke-[2.2]" : "text-text-secondary stroke-[1.8]",
                ].join(" ")}
              />
              <span
                className={[
                  "text-[10px] tracking-tight leading-none",
                  active ? "font-semibold text-emerald" : "font-normal text-text-secondary",
                ].join(" ")}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Decorative Home Indicator Bar (Figma: 2:301) */}
      <div
        className="w-[106px] h-1 bg-surface-elevated/80 rounded-full mx-auto mt-1 mb-0.5"
        data-node-id="2:301"
        data-name="Home indicator"
      />
    </nav>
  );
}
