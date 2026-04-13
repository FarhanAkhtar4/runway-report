"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import { TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { FinancialSnapshot } from "./hooks";

interface MrrGrowthChartProps {
  snapshots: FinancialSnapshot[];
}

export function MrrGrowthChart({ snapshots }: MrrGrowthChartProps) {
  const chartData = useMemo(() => {
    if (!snapshots || snapshots.length < 2) return [];

    const sorted = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
    return sorted.slice(1).map((snap, idx) => {
      const prev = sorted[idx];
      const growthRate = prev.mrr > 0
        ? ((snap.mrr - prev.mrr) / prev.mrr) * 100
        : 0;
      return {
        date: new Date(snap.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        growthRate: parseFloat(growthRate.toFixed(2)),
        mrr: snap.mrr,
        mrrDelta: snap.mrr - prev.mrr,
      };
    });
  }, [snapshots]);

  if (chartData.length === 0) return null;

  const avgGrowth = chartData.reduce((sum, d) => sum + d.growthRate, 0) / chartData.length;
  const latestGrowth = chartData[chartData.length - 1]?.growthRate ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center size-7 rounded-md bg-emerald-100 dark:bg-emerald-900/50">
                <TrendingUp className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              </div>
              <div>
                <CardTitle className="text-base">MRR Growth Rate</CardTitle>
                <CardDescription>Week-over-week MRR growth percentage</CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <div className="text-right">
                <p className="text-muted-foreground">Latest</p>
                <p className={`font-semibold ${latestGrowth >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {latestGrowth >= 0 ? "+" : ""}{latestGrowth.toFixed(1)}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-muted-foreground">Average</p>
                <p className={`font-semibold ${avgGrowth >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {avgGrowth >= 0 ? "+" : ""}{avgGrowth.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="mrrGrowthGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="mrrGrowthNegativeGradient" x1="0" y1="1" x2="0" y2="0">
                    <stop offset="5%" stopColor="#e11d48" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#e11d48" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted/30" />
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
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [
                    `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`,
                    "Growth Rate",
                  ]}
                  labelFormatter={(label) => `Week of ${label}`}
                />
                <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" />
                <ReferenceLine
                  y={avgGrowth}
                  stroke="#059669"
                  strokeDasharray="5 5"
                  strokeOpacity={0.5}
                  label={{
                    value: `Avg: ${avgGrowth >= 0 ? "+" : ""}${avgGrowth.toFixed(1)}%`,
                    position: "right",
                    fill: "#059669",
                    fontSize: 10,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="growthRate"
                  stroke="#059669"
                  strokeWidth={2}
                  fill="url(#mrrGrowthGradient)"
                  dot={{ r: 3, fill: "#059669", strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: "#059669", strokeWidth: 2, stroke: "#fff" }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
