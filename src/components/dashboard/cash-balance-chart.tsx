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

interface CashBalanceChartProps {
  snapshots: FinancialSnapshot[];
}

export function CashBalanceChart({ snapshots }: CashBalanceChartProps) {
  const sorted = snapshots
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-12);

  // Find the minimum cash balance for the indicator line
  const minBalance = sorted.length > 0
    ? Math.min(...sorted.map((s) => s.cashBalance))
    : 0;

  const data = sorted.map((s) => ({
    date: format(parseISO(s.date), "MMM d"),
    cash: Math.round(s.cashBalance),
  }));

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Cash Balance Trend</CardTitle>
        <CardDescription>Weekly cash balance over time</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="cashGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.3} />
                  <stop offset="50%" stopColor="#059669" stopOpacity={0.15} />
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
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
              />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [
                  new Intl.NumberFormat("en-US", {
                    style: "currency",
                    currency: "USD",
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 0,
                  }).format(value),
                  "Cash Balance",
                ]}
              />
              {/* $0 reference line — subtle */}
              <ReferenceLine
                y={0}
                stroke="hsl(var(--muted-foreground))"
                strokeDasharray="4 4"
                strokeWidth={1}
              />
              {/* Min balance indicator line */}
              <ReferenceLine
                y={Math.round(minBalance)}
                stroke="#f59e0b"
                strokeDasharray="6 3"
                strokeWidth={1.5}
                label={{
                  value: `Min: $${(minBalance / 1000).toFixed(0)}K`,
                  position: "left",
                  fill: "#f59e0b",
                  fontSize: 10,
                }}
              />
              <Area
                type="monotone"
                dataKey="cash"
                stroke="#14b8a6"
                strokeWidth={2}
                fill="url(#cashGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
