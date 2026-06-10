import { Calendar, ChevronDown, Filter } from "lucide-react";

export function TopBar({ name = "Mayank" }: { name?: string }) {
  return (
    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight flex items-center gap-2">
          Hello, {name}! <span className="text-2xl">👋</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Here's your overview for today.</p>
      </div>
      <div className="flex items-center gap-2">
        <button className="flex items-center gap-2 rounded-xl border border-border bg-card/70 px-3.5 py-2 text-sm hover:bg-secondary transition">
          <Calendar className="size-4 text-muted-foreground" />
          This Month
          <ChevronDown className="size-4 text-muted-foreground" />
        </button>
        <button className="flex items-center gap-2 rounded-xl border border-border bg-card/70 px-3.5 py-2 text-sm hover:bg-secondary transition">
          <Filter className="size-4 text-muted-foreground" />
          Filter
        </button>
      </div>
    </div>
  );
}
