import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { MetricCards } from "@/components/dashboard/MetricCards";
import { NLExpenseInput } from "@/components/dashboard/NLExpenseInput";
import { BuddyInsight } from "@/components/dashboard/BuddyInsight";
import { SpendingTrendChart } from "@/components/dashboard/SpendingTrendChart";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";
import { RecentExpenses } from "@/components/expenses/RecentExpenses";
import { MonthlyBudgetCard } from "@/components/dashboard/MonthlyBudgetCard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — BudgetBuddy" },
      { name: "description", content: "Track, understand and save. Log expenses in natural language." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const handleAddTransactionClick = () => {
    const input = document.getElementById("nl-expense-input");
    if (input) {
      input.focus();
      input.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <AppShell title="Dashboard">
      {/* 1. Header section: Greeting, date selector and Add transaction button (Figma: 2:727 - 2:731 / 2:1696) */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 mb-6">
        <div>
          <div
            className="text-[10px] sm:text-[11px] font-semibold text-emerald uppercase tracking-wider mb-1"
            data-node-id="2:727"
          >
            YOUR MONEY, IN FOCUS
          </div>
          <h2
            className="text-[26px] sm:text-[30px] font-semibold text-foreground tracking-tight leading-tight"
            data-node-id="2:728"
          >
            Good evening, Ananya
          </h2>
          <p
            className="text-[13px] sm:text-[14px] text-text-secondary mt-1"
            data-node-id="2:729"
          >
            Good evening! Here&apos;s your financial overview.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {/* Period selector (Figma: 2:730) */}
          <div
            className="h-10 px-4 rounded-[14px] bg-card border border-border flex items-center gap-2 text-[12px] text-foreground font-medium cursor-pointer hover:bg-surface-elevated transition-colors select-none shrink-0 whitespace-nowrap"
            data-node-id="2:730"
            data-name="Period selector"
          >
            <span>01 – 10 Nov 2026</span>
            <span className="text-text-secondary text-xs">⌄</span>
          </div>

          {/* + Add transaction Button (Figma: 2:1696) */}
          <button
            type="button"
            onClick={handleAddTransactionClick}
            className="h-[44px] px-4 rounded-[12px] bg-emerald text-canvas font-semibold text-[13px] flex items-center gap-2 hover:bg-emerald/90 transition-all shadow-xs cursor-pointer select-none shrink-0 whitespace-nowrap"
            data-node-id="2:1696"
            data-name="Button / Primary"
          >
            <Plus className="size-4 stroke-[2.5]" />
            <span>Add transaction</span>
          </button>
        </div>
      </div>

      {/* 2. Four financial metric cards (Figma: 2:736 - 2:748) */}
      <section className="mb-5">
        <MetricCards />
      </section>

      {/* 3. Prominent AI expense composer */}
      <section className="mb-4">
        <NLExpenseInput />
      </section>

      {/* 4. Buddy spending insight (visually secondary, reduced height and emphasis) */}
      <section className="mb-6">
        <BuddyInsight />
      </section>

      {/* 5. Monthly spending chart and category breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-4 items-start mb-5">
        <SpendingTrendChart />
        <CategoryBreakdown />
      </section>

      {/* 6. Recent transactions and monthly budget */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-4 items-start mb-6">
        <RecentExpenses />
        <MonthlyBudgetCard />
      </section>
    </AppShell>
  );
}
