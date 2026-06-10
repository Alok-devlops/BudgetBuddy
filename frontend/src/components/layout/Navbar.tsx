import { Link } from "@tanstack/react-router";
import { LayoutDashboard, Receipt, BarChart3, Shield, Settings, ChevronDown } from "lucide-react";

const nav = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard, active: true },
  { label: "Expenses", to: "/", icon: Receipt },
  { label: "Analytics", to: "/", icon: BarChart3 },
  { label: "Budgets", to: "/", icon: Shield },
  { label: "Settings", to: "/", icon: Settings },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-xl bg-background/70 border-b border-border">
      <div className="max-w-[1600px] mx-auto flex items-center gap-6 px-6 lg:px-8 h-16">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div
            className="size-9 rounded-xl grid place-items-center text-primary-foreground glow-primary"
            style={{ background: "var(--gradient-primary)" }}
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M6 7h12l-1 12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7Z" strokeLinejoin="round" />
              <path d="M9 7a3 3 0 0 1 6 0" strokeLinecap="round" />
            </svg>
          </div>
          <span className="font-semibold tracking-tight">BudgetBuddy</span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                className={[
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  item.active
                    ? "bg-secondary text-foreground font-medium"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                ].join(" ")}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="ml-auto flex items-center gap-2">
          <div
            className="size-9 rounded-full grid place-items-center text-xs font-semibold text-primary-foreground"
            style={{ background: "var(--gradient-primary)" }}
          >
            MB
          </div>
          <span className="hidden sm:block text-sm font-medium">Mayank</span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}
