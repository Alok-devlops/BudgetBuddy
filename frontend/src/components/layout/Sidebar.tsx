import { Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Receipt,
  BarChart3,
  FolderOpen,
  Shield,
  FileText,
  Settings,
  ChevronDown,
  PartyPopper,
} from "lucide-react";
import { useSummary } from "@/hooks/useDashboard";

const nav = [
  { label: "Dashboard", to: "/", icon: LayoutDashboard, active: true },
  { label: "Expenses", to: "/", icon: Receipt },
  { label: "Analytics", to: "/", icon: BarChart3 },
  { label: "Categories", to: "/", icon: FolderOpen },
  { label: "Budgets", to: "/", icon: Shield },
  { label: "Reports", to: "/", icon: FileText },
  { label: "Settings", to: "/", icon: Settings },
];

export function Sidebar() {
  const { data: summary } = useSummary();
  const budget = summary?.budget ?? { spent: 12500, total: 17500 };
  const pct = Math.min(100, Math.round((budget.spent / budget.total) * 100));
  const circ = 2 * Math.PI * 28;

  return (
    <aside className="hidden lg:flex w-[260px] shrink-0 flex-col bg-sidebar border-r border-sidebar-border p-5 gap-6">
      {/* Brand */}
      <div className="flex items-center gap-3">
        <div className="size-11 rounded-2xl grid place-items-center text-primary-foreground glow-primary"
             style={{ background: "var(--gradient-primary)" }}>
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M6 7h12l-1 12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L6 7Z" strokeLinejoin="round"/>
            <path d="M9 7a3 3 0 0 1 6 0" strokeLinecap="round"/>
          </svg>
        </div>
        <div>
          <div className="font-semibold tracking-tight">BudgetBuddy</div>
          <div className="text-xs text-muted-foreground">Track. Understand. Save.</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.to}
              className={[
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                item.active
                  ? "bg-sidebar-accent text-foreground font-medium"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
              ].join(" ")}
            >
              <Icon className="size-[18px]" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Budget card */}
      <div className="mt-auto glass-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm font-medium">This Month's Budget</div>
          <button className="text-xs text-primary hover:text-primary-glow">Edit</button>
        </div>
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 64 64" className="size-16 -rotate-90">
            <circle cx="32" cy="32" r="28" stroke="var(--color-secondary)" strokeWidth="6" fill="none" />
            <circle
              cx="32" cy="32" r="28"
              stroke="var(--color-primary)" strokeWidth="6" fill="none"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ - (circ * pct) / 100}
            />
          </svg>
          <div>
            <div className="text-sm font-semibold">{pct}%</div>
            <div className="text-base font-semibold">₹{budget.spent.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground">of ₹{budget.total.toLocaleString()}</div>
          </div>
        </div>
        <div className="mt-3 h-1.5 rounded-full bg-secondary overflow-hidden">
          <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--gradient-primary)" }} />
        </div>
        <div className="mt-3 text-sm flex items-center gap-1.5">
          You're doing great! <PartyPopper className="size-4 text-primary" />
        </div>
        <div className="text-xs text-muted-foreground">Keep tracking to save more.</div>
      </div>

      {/* User */}
      <div className="flex items-center gap-3 pt-3 border-t border-sidebar-border">
        <div className="size-10 rounded-full grid place-items-center text-sm font-semibold text-primary-foreground"
             style={{ background: "var(--gradient-primary)" }}>
          MB
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium truncate">Mayank B.</div>
          <div className="text-xs text-muted-foreground truncate">mayankb@email.com</div>
        </div>
        <ChevronDown className="size-4 text-muted-foreground" />
      </div>
    </aside>
  );
}
