import { Link } from "@tanstack/react-router";
import { useSummary } from "@/hooks/useDashboard";

export function MonthlyBudgetCard() {
  const { data: summary } = useSummary();

  const spent = summary?.total_spent ?? 32450;
  const total = summary?.budget?.total ?? 50000;
  const remaining = Math.max(0, total - spent);
  const percentSpent = total > 0 ? Math.min(100, Math.round((spent / total) * 100)) : 0;

  return (
    <div
      className="rounded-[16px] bg-card border border-border p-5 sm:p-6 flex flex-col justify-between"
      data-node-id="2:823"
      data-name="Monthly budget"
    >
      <div>
        <h3
          className="text-[17px] font-semibold text-foreground tracking-tight"
          data-node-id="2:824"
        >
          Your monthly budget
        </h3>

        <div className="mt-4">
          <p
            className="text-[28px] sm:text-[30px] font-semibold text-foreground tracking-tight leading-tight"
            data-node-id="2:825"
          >
            ₹{remaining.toLocaleString()}
          </p>
          <p
            className="text-[12px] text-text-secondary mt-1"
            data-node-id="2:826"
          >
            left to spend this month
          </p>
        </div>

        {/* Progress Bar (Figma: 2:827 & 2:828) */}
        <div className="mt-5">
          <div
            className="h-2 w-full rounded-full bg-border overflow-hidden"
            data-node-id="2:827"
            data-name="Budget track"
          >
            <div
              className="h-full rounded-full bg-emerald transition-all duration-500"
              style={{ width: `${percentSpent}%` }}
              data-node-id="2:828"
              data-name={`${percentSpent}% spent`}
            />
          </div>

          <div className="flex items-center justify-between mt-2 text-[11px] text-text-secondary">
            <span data-node-id="2:829">₹{spent.toLocaleString()} spent</span>
            <span data-node-id="2:830">₹{total.toLocaleString()} total</span>
          </div>
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-border/40">
        <Link
          to={"/budgets" as any}
          className="text-[12px] font-semibold text-emerald hover:underline inline-flex items-center gap-1.5"
          data-node-id="2:831"
        >
          <span>Manage budgets</span>
          <span>→</span>
        </Link>
      </div>
    </div>
  );
}
