import { useSummary } from "@/hooks/useDashboard";

export function MetricCards() {
  const { data: summary } = useSummary();
  const vs = summary?.vs_last_month;

  const totalSpent = summary?.total_spent ?? 32450;
  const budgetTotal = summary?.budget?.total ?? 50000;
  const remaining = Math.max(0, budgetTotal - totalSpent);
  const percentLeft = budgetTotal > 0 ? ((remaining / budgetTotal) * 100).toFixed(1) : "0";
  const avgExpense = summary?.average_expense ?? 3245;
  const totalTransactions = summary?.total_transactions ?? 86;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* 1. Monthly Spending (Figma: 2:736 / 2:835) */}
      <div
        className="rounded-[14px] sm:rounded-[16px] border border-border p-4 sm:p-5 flex flex-col justify-between min-h-[114px] sm:h-[132px] transition-all hover:border-emerald/40"
        style={{
          backgroundImage:
            "linear-gradient(140deg, #14362E 7.4%, #151D27 81.5%)",
        }}
        data-node-id="2:736"
        data-name="Card / Metric - Monthly spending"
      >
        <p className="text-[12px] sm:text-[13px] font-medium text-text-secondary">
          Monthly spending
        </p>
        <div>
          <p className="text-[22px] sm:text-[28px] lg:text-[30px] font-semibold text-foreground tracking-tight leading-tight">
            ₹{totalSpent.toLocaleString()}
          </p>
          <p className="text-[10px] sm:text-[11px] font-medium text-emerald mt-1.5 flex items-center gap-1">
            <span>↓ {vs?.total_spent ?? 8.2}% vs last month</span>
          </p>
        </div>
      </div>

      {/* 2. Remaining Budget (Figma: 2:740 / 2:839) */}
      <div
        className="rounded-[14px] sm:rounded-[16px] border border-border p-4 sm:p-5 flex flex-col justify-between min-h-[114px] sm:h-[132px] transition-all hover:border-sky/40"
        style={{
          backgroundImage:
            "linear-gradient(140deg, #172C3C 7.4%, #151D27 81.5%)",
        }}
        data-node-id="2:740"
        data-name="Card / Metric - Remaining budget"
      >
        <p className="text-[12px] sm:text-[13px] font-medium text-text-secondary">
          Remaining budget
        </p>
        <div>
          <p className="text-[22px] sm:text-[28px] lg:text-[30px] font-semibold text-foreground tracking-tight leading-tight">
            ₹{remaining.toLocaleString()}
          </p>
          <p className="text-[10px] sm:text-[11px] font-medium text-emerald mt-1.5 flex items-center gap-1">
            <span>{percentLeft}% of ₹{budgetTotal.toLocaleString()} left</span>
          </p>
        </div>
      </div>

      {/* 3. Average Daily Spending (Figma: 2:744 / 2:843) */}
      <div
        className="rounded-[14px] sm:rounded-[16px] bg-card border border-border p-4 sm:p-5 flex flex-col justify-between min-h-[114px] sm:h-[132px] transition-all hover:border-border/80"
        data-node-id="2:744"
        data-name="Card / Metric - Average daily spending"
      >
        <p className="text-[12px] sm:text-[13px] font-medium text-text-secondary">
          Average daily spending
        </p>
        <div>
          <p className="text-[22px] sm:text-[28px] lg:text-[30px] font-semibold text-foreground tracking-tight leading-tight">
            ₹{avgExpense.toLocaleString()}
          </p>
          <p className="text-[10px] sm:text-[11px] font-medium text-emerald mt-1.5">
            Across 10 days this month
          </p>
        </div>
      </div>

      {/* 4. Total Transactions (Figma: 2:748 / 2:847) */}
      <div
        className="rounded-[14px] sm:rounded-[16px] bg-card border border-border p-4 sm:p-5 flex flex-col justify-between min-h-[114px] sm:h-[132px] transition-all hover:border-border/80"
        data-node-id="2:748"
        data-name="Card / Metric - Total transactions"
      >
        <p className="text-[12px] sm:text-[13px] font-medium text-text-secondary">
          Total transactions
        </p>
        <div>
          <p className="text-[22px] sm:text-[28px] lg:text-[30px] font-semibold text-foreground tracking-tight leading-tight">
            {totalTransactions}
          </p>
          <p className="text-[10px] sm:text-[11px] font-medium text-emerald mt-1.5">
            All expenses, in one place
          </p>
        </div>
      </div>
    </div>
  );
}
