import { createFileRoute } from "@tanstack/react-router";
import { Calendar, FileText, LineChart, PieChart } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { TopBar } from "@/components/layout/TopBar";
import { StatCard } from "@/components/dashboard/StatCard";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";
import { RecentExpenses } from "@/components/expenses/RecentExpenses";
import { NLExpenseInput } from "@/components/dashboard/NLExpenseInput";
import { useSummary } from "@/hooks/useDashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "BudgetBuddy — AI-powered Personal Finance" },
      { name: "description", content: "Track, understand and save. Log expenses in natural language." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { data: summary } = useSummary();
  const trends = summary?.trends ?? {};
  const vs = summary?.vs_last_month ?? {};

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="max-w-400 mx-auto w-full p-6 lg:p-8">
        <TopBar />

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
          <StatCard
            label="Total Spent"
            value={`₹${(summary?.total_spent ?? 0).toLocaleString()}`}
            delta={vs.total_spent}
            trend={trends.total_spent}
            icon={Calendar}
            accent="oklch(0.62 0.22 290)"
          />
          <StatCard
            label="Transactions"
            value={`${summary?.total_transactions ?? 0}`}
            delta={vs.total_transactions}
            trend={trends.total_transactions}
            icon={FileText}
            accent="oklch(0.72 0.17 150)"
          />
          <StatCard
            label="Avg. Expense"
            value={`₹${summary?.average_expense ?? 0}`}
            delta={vs.average_expense}
            trend={trends.average_expense}
            icon={LineChart}
            accent="oklch(0.78 0.17 70)"
          />
        </section>

        <section className="mb-6">
          <NLExpenseInput />
        </section>

        <section className="grid grid-cols-1 xl:grid-cols-[1.15fr_1fr] gap-4 mb-6">
          <CategoryBreakdown />
          <RecentExpenses />
        </section>

        
      </main>
    </div>
  );
}
