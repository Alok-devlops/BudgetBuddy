import { Link } from "@tanstack/react-router";
import { Utensils, Car, ShoppingBag, Film, Lightbulb, Receipt } from "lucide-react";
import { useExpenses } from "@/hooks/useDashboard";

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Food: Utensils,
  "Food & dining": Utensils,
  Transport: Car,
  Shopping: ShoppingBag,
  Entertainment: Film,
  "Bills & Utilities": Lightbulb,
  Housing: Lightbulb,
};

const DEFAULT_EXPENSES = [
  { id: "1", title: "The Green Bowl", category: "Food & dining", amount: 450, date: "Today, 1:24 PM" },
  { id: "2", title: "Uber", category: "Transport", amount: 280, date: "Today, 9:15 AM" },
  { id: "3", title: "Amazon", category: "Shopping", amount: 1299, date: "Yesterday" },
];

export function RecentExpenses() {
  const { data: apiExpenses } = useExpenses(3);
  const expenses = apiExpenses && apiExpenses.length > 0 ? apiExpenses.slice(0, 3) : DEFAULT_EXPENSES;

  return (
    <div
      className="rounded-[16px] bg-card border border-border p-5 sm:p-6"
      data-node-id="2:799"
      data-name="Recent transactions"
    >
      <div className="flex items-center justify-between mb-4">
        <h3
          className="text-[17px] font-semibold text-foreground tracking-tight"
          data-node-id="2:800"
        >
          Recent transactions
        </h3>
        <Link
          to={"/transactions" as any}
          className="text-[11px] font-semibold text-emerald hover:underline flex items-center gap-1"
          data-node-id="2:801"
        >
          <span>View all</span>
          <span>→</span>
        </Link>
      </div>

      <div className="space-y-2">
        {expenses.map((e) => {
          const Icon = CATEGORY_ICONS[e.category] ?? Receipt;
          return (
            <div
              key={e.id}
              className="flex items-center justify-between p-2.5 sm:p-3 rounded-[12px] hover:bg-surface-elevated/50 transition-colors"
              data-node-id="2:802"
              data-name="Row / Transaction"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Category Tile (Figma: 2:173) */}
                <div
                  className="size-10 rounded-[12px] bg-surface-accent flex items-center justify-center shrink-0 text-emerald"
                  data-node-id="I2:802;2:173"
                  data-name="Category tile"
                >
                  <Icon className="size-4.5" />
                </div>
                <div className="min-w-0">
                  <p
                    className="text-[14px] font-medium text-foreground truncate"
                    data-node-id="I2:802;2:176"
                  >
                    {e.title}
                  </p>
                  <p
                    className="text-[11px] text-text-secondary truncate mt-0.5"
                    data-node-id="I2:802;2:177"
                  >
                    {e.category} · {e.date}
                  </p>
                </div>
              </div>

              {/* Amount (Figma: 2:178) */}
              <div
                className="text-[14px] font-semibold text-foreground tabular-nums ml-4 shrink-0"
                data-node-id="I2:802;2:178"
              >
                −₹{e.amount.toLocaleString()}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
