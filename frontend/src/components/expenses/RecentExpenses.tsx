import { Pizza, Car, ShoppingBag, Film, Lightbulb, Receipt } from "lucide-react";
import { useExpenses } from "@/hooks/useDashboard";

const CATEGORY_STYLE: Record<string, { icon: React.ComponentType<{ className?: string }>; color: string; bg: string }> = {
  Food:              { icon: Pizza,       color: "oklch(0.67 0.22 25)",  bg: "oklch(0.67 0.22 25 / 0.15)" },
  Transport:         { icon: Car,         color: "oklch(0.68 0.18 230)", bg: "oklch(0.68 0.18 230 / 0.15)" },
  Shopping:          { icon: ShoppingBag, color: "oklch(0.72 0.17 150)", bg: "oklch(0.72 0.17 150 / 0.15)" },
  Entertainment:     { icon: Film,        color: "oklch(0.62 0.22 290)", bg: "oklch(0.62 0.22 290 / 0.18)" },
  "Bills & Utilities": { icon: Lightbulb, color: "oklch(0.78 0.17 70)",  bg: "oklch(0.78 0.17 70 / 0.15)" },
};

export function RecentExpenses() {
  const { data: expenses = [] } = useExpenses(5);

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-semibold">Recent Expenses</h3>
        <button className="text-sm text-primary hover:text-primary-glow font-medium">View All</button>
      </div>
      <ul className="divide-y divide-border/60">
        {expenses.map((e) => {
          const style = CATEGORY_STYLE[e.category] ?? { icon: Receipt, color: "var(--color-muted-foreground)", bg: "var(--color-secondary)" };
          const Icon = style.icon;
          return (
            <li key={e.id} className="grid grid-cols-[auto_1fr_auto_auto] items-center gap-4 py-3.5">
              <div className="size-11 rounded-xl grid place-items-center" style={{ background: style.bg, color: style.color }}>
                <Icon className="size-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-medium truncate">{e.title}</div>
                <div className="text-xs" style={{ color: style.color }}>{e.category}</div>
              </div>
              <div className="text-sm font-semibold tabular-nums">₹{e.amount.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground w-14 text-right">{e.date}</div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
