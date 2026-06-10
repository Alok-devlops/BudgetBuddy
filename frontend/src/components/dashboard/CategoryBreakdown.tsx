import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { ChevronDown } from "lucide-react";
import { useCategoryBreakdown, useSummary } from "@/hooks/useDashboard";

const COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
  "var(--color-chart-6)",
];

export function CategoryBreakdown() {
  const { data: items = [] } = useCategoryBreakdown();
  const { data: summary } = useSummary();
  const total = summary?.total_spent ?? items.reduce((s, i) => s + i.amount, 0);

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold">Spending by Category</h3>
        <button className="flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground">
          This Month <ChevronDown className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.1fr] gap-6 items-center">
        <div className="relative w-full" style={{ height: 320 }}>
          <ResponsiveContainer width="100%" height={320} minWidth={0} minHeight={0}>
            <PieChart>
              <Pie
                data={items}
                dataKey="amount"
                nameKey="category"
                innerRadius={70}
                outerRadius={110}
                paddingAngle={2}
                stroke="none"
              >
                {items.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 grid place-items-center pointer-events-none">
            <div className="text-center">
              <div className="text-xl font-semibold">₹{total.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Total</div>
            </div>
          </div>
        </div>
        <ul className="space-y-3">
          {items.map((it, i) => (
            <li key={it.category} className="grid grid-cols-[1fr_auto_auto] items-center gap-4 text-sm">
              <div className="flex items-center gap-2.5">
                <span className="size-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                <span>{it.category}</span>
              </div>
              <span className="text-muted-foreground tabular-nums">₹{it.amount.toLocaleString()}</span>
              <span className="text-muted-foreground tabular-nums w-10 text-right">{it.percent}%</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
