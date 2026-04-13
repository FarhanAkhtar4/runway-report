"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { FinancialSnapshot } from "./hooks";
import { format, parseISO } from "date-fns";

interface ChurnRateChartProps {
  snapshots: FinancialSnapshot[];
}

export function ChurnRateChart({ snapshots }: ChurnRateChartProps) {
  const data = snapshots
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-12)
    .map((s) => ({
      date: format(parseISO(s.date), "MMM d"),
      churnRate: s.activeSubscriptions > 0
        ? Number(((s.churnedSubscriptions / s.activeSubscriptions) * 100).toFixed(2))
        : 0,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Churn Rate Trend</CardTitle>
        <CardDescription>
          Weekly churn rate as percentage of active subscriptions
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="churnGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                className="text-muted-foreground"
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                className="text-muted-foreground"
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v.toFixed(1)}%`}
                domain={[0, "auto"]}
              />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [`${value.toFixed(2)}%`, "Churn Rate"]}
              />
              <ReferenceLine
                y={3}
                stroke="#e11d48"
                strokeDasharray="4 4"
                strokeWidth={1.5}
                label={{
                  value: "3% Danger",
                  position: "right",
                  fill: "#e11d48",
                  fontSize: 10,
                }}
              />
              <Area
                type="monotone"
                dataKey="churnRate"
                stroke="#059669"
                strokeWidth={2}
                fill="url(#churnGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
