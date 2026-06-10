import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { ArrowUpRight, type LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  delta?: number;
  trend?: number[];
  icon: LucideIcon;
  accent: string; // css color var
  sublabel?: string;
}

export function StatCard({ label, value, delta, trend = [], icon: Icon, accent, sublabel }: StatCardProps) {
  const data = trend.map((v, i) => ({ i, v }));
  const gradId = `g-${label.replace(/\s+/g, "")}`;
  return (
    <div className="glass-card p-5 flex flex-col gap-3 relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div className="text-sm text-muted-foreground">{label}</div>
        <div
          className="size-9 rounded-xl grid place-items-center"
          style={{ background: `color-mix(in oklab, ${accent} 18%, transparent)`, color: accent }}
        >
          <Icon className="size-4.5" />
        </div>
      </div>
      <div>
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        {sublabel ? (
          <div className="text-sm text-muted-foreground mt-1">{sublabel}</div>
        ) : (
          delta !== undefined && (
            <div className="text-xs flex items-center gap-1 mt-1 text-[oklch(0.78_0.17_150)]">
              <ArrowUpRight className="size-3.5" />
              <span className="font-medium">{delta}%</span>
              <span className="text-muted-foreground">vs last month</span>
            </div>
          )
        )}
      </div>
      <div className="h-14 -mx-2 -mb-2">
        <ResponsiveContainer width="100%" height={320} minWidth={0} minHeight={0}>
          <AreaChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={accent} stopOpacity={0.35} />
                <stop offset="100%" stopColor={accent} stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke={accent} strokeWidth={2} fill={`url(#${gradId})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
