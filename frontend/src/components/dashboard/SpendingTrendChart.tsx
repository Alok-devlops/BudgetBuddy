import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useSummary } from "@/hooks/useDashboard";

const BASE_CUMULATIVE_DATA = [
  { day: "01 Nov", amount: 3200 },
  { day: "02 Nov", amount: 6450 },
  { day: "03 Nov", amount: 9800 },
  { day: "04 Nov", amount: 13100 },
  { day: "05 Nov", amount: 17200 },
  { day: "06 Nov", amount: 20400 },
  { day: "07 Nov", amount: 23800 },
  { day: "08 Nov", amount: 26900 },
  { day: "09 Nov", amount: 29800 },
  { day: "10 Nov", amount: 32450 },
];

export function SpendingTrendChart() {
  const { data: summary } = useSummary();
  const totalSpent = summary?.total_spent ?? 32450;

  // Scale data points proportionally if backend returns a different total
  const chartData = useMemo(() => {
    const scale = totalSpent > 0 ? totalSpent / 32450 : 1;
    return BASE_CUMULATIVE_DATA.map((d) => ({
      ...d,
      amount: Math.round(d.amount * scale),
    }));
  }, [totalSpent]);

  return (
    <div
      className="rounded-[16px] bg-card border border-border p-5 sm:p-6"
      data-node-id="2:757"
      data-name="Monthly spending • cumulative"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3
            className="text-[17px] font-semibold text-foreground tracking-tight"
            data-node-id="I2:757;2:196"
          >
            Monthly spending
          </h3>
          <p
            className="text-[10px] font-medium text-text-secondary uppercase tracking-wider mt-0.5"
            data-node-id="I2:757;2:197"
          >
            NOVEMBER 2026 • CUMULATIVE
          </p>
        </div>

        <div className="text-right">
          <p className="text-[18px] sm:text-[20px] font-semibold text-foreground tracking-tight">
            ₹{totalSpent.toLocaleString()}
          </p>
          <p className="text-[10px] text-text-secondary">01 – 10 Nov</p>
        </div>
      </div>

      <div className="h-[210px] w-full -ml-2">
        <ResponsiveContainer width="100%" height={210} minWidth={0} minHeight={0}>
          <AreaChart data={chartData} margin={{ top: 12, right: 14, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="emeraldCumulative" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#263341"
              strokeDasharray="3 3"
              vertical={false}
              opacity={0.7}
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 11 }}
              ticks={["01 Nov", "05 Nov", "10 Nov"]}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94A3B8", fontSize: 10 }}
              tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              domain={[0, "auto"]}
              width={42}
            />

            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const data = payload[0].payload;
                return (
                  <div className="rounded-[10px] bg-sidebar border border-border px-3 py-2 text-xs shadow-lg">
                    <p className="text-text-secondary">{data.day}</p>
                    <p className="text-sm font-semibold text-foreground mt-0.5">
                      ₹{data.amount.toLocaleString()}
                    </p>
                  </div>
                );
              }}
            />

            <Area
              type="monotone"
              dataKey="amount"
              stroke="#10B981"
              strokeWidth={2.5}
              fill="url(#emeraldCumulative)"
              activeDot={{ r: 5, fill: "#10B981", stroke: "#0B0F14", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
