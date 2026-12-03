import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { useCategoryBreakdown, useSummary } from "@/hooks/useDashboard";

const CATEGORY_COLORS: Record<string, string> = {
  Housing: "#10B981",
  "Food & dining": "#38BDF8",
  Food: "#38BDF8",
  Shopping: "#8B5CF6",
  Transport: "#5EEAD4",
  Entertainment: "#F59E0B",
  "Bills & Utilities": "#EC4899",
  Other: "#94A3B8",
  Others: "#94A3B8",
};

const DEFAULT_ITEMS = [
  { category: "Housing", amount: 15000, percent: 46 },
  { category: "Food & dining", amount: 6850, percent: 21 },
  { category: "Shopping", amount: 5400, percent: 17 },
  { category: "Transport", amount: 3200, percent: 10 },
  { category: "Other", amount: 2000, percent: 6 },
];

export function CategoryBreakdown() {
  const { data: apiItems } = useCategoryBreakdown();
  const { data: summary } = useSummary();

  const items = apiItems && apiItems.length > 0 ? apiItems : DEFAULT_ITEMS;
  const total = summary?.total_spent ?? items.reduce((s, i) => s + i.amount, 0);

  const formattedTotal =
    total >= 1000 ? `₹${(total / 1000).toFixed(1)}k` : `₹${total}`;

  return (
    <div
      className="rounded-[16px] bg-card border border-border p-5 sm:p-6"
      data-node-id="2:774"
      data-name="Spending by category"
    >
      <div className="mb-4">
        <h3
          className="text-[17px] font-semibold text-foreground tracking-tight"
          data-node-id="2:775"
        >
          Where it’s going
        </h3>
        <p
          className="text-[11px] text-text-secondary mt-0.5"
          data-node-id="2:776"
        >
          Month to date
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5 sm:gap-6 pt-2">
        {/* Donut Chart (Figma: 2:1673 & 2:783) */}
        <div className="relative size-[130px] shrink-0">
          <ResponsiveContainer width={130} height={130} minWidth={0} minHeight={0}>
            <PieChart>
              <Pie
                data={items}
                dataKey="amount"
                nameKey="category"
                innerRadius={42}
                outerRadius={58}
                paddingAngle={3}
                stroke="none"
              >
                {items.map((it, i) => (
                  <Cell
                    key={it.category || i}
                    fill={CATEGORY_COLORS[it.category] ?? "#94A3B8"}
                  />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 grid place-items-center pointer-events-none">
            <span
              className="text-[14px] font-semibold text-foreground tracking-tight"
              data-node-id="2:783"
            >
              {formattedTotal}
            </span>
          </div>
        </div>

        {/* Legend (Figma: 2:784 - 2:798) */}
        <div className="w-full flex-1 space-y-2.5">
          {items.slice(0, 5).map((it) => {
            const color = CATEGORY_COLORS[it.category] ?? "#94A3B8";
            return (
              <div
                key={it.category}
                className="flex items-center justify-between text-[11px] sm:text-[12px]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="size-2 rounded-[2px] shrink-0"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-text-secondary truncate">
                    {it.category}
                  </span>
                </div>
                <span className="font-medium text-foreground tabular-nums ml-2">
                  ₹{it.amount.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
