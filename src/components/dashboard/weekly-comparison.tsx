"use client";

import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { FinancialSnapshot } from "./hooks";

interface WeeklyComparisonProps {
  latestSnapshot: FinancialSnapshot | null;
  previousSnapshot: FinancialSnapshot | null;
}

interface MetricDelta {
  label: string;
  current: number;
  previous: number;
  delta: number;
  deltaPercent: number;
  format: "currency" | "number" | "percent" | "months";
  invertColor?: boolean; // true when lower is better (e.g., burn rate)
}

function formatValue(value: number, format: MetricDelta["format"]): string {
  switch (format) {
    case "currency":
      if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
      return `$${value.toFixed(0)}`;
    case "number":
      return new Intl.NumberFormat().format(value);
    case "percent":
      return `${value.toFixed(1)}%`;
    case "months":
      return `${value.toFixed(1)}mo`;
    default:
      return String(value);
  }
}

export function WeeklyComparison({ latestSnapshot, previousSnapshot }: WeeklyComparisonProps) {
  if (!latestSnapshot || !previousSnapshot) return null;

  const metrics: MetricDelta[] = [
    {
      label: "MRR",
      current: latestSnapshot.mrr,
      previous: previousSnapshot.mrr,
      delta: latestSnapshot.mrr - previousSnapshot.mrr,
      deltaPercent: previousSnapshot.mrr > 0
        ? ((latestSnapshot.mrr - previousSnapshot.mrr) / previousSnapshot.mrr) * 100
        : 0,
      format: "currency",
    },
    {
      label: "Subscriptions",
      current: latestSnapshot.activeSubscriptions,
      previous: previousSnapshot.activeSubscriptions,
      delta: latestSnapshot.activeSubscriptions - previousSnapshot.activeSubscriptions,
      deltaPercent: previousSnapshot.activeSubscriptions > 0
        ? ((latestSnapshot.activeSubscriptions - previousSnapshot.activeSubscriptions) / previousSnapshot.activeSubscriptions) * 100
        : 0,
      format: "number",
    },
    {
      label: "Cash Balance",
      current: latestSnapshot.cashBalance,
      previous: previousSnapshot.cashBalance,
      delta: latestSnapshot.cashBalance - previousSnapshot.cashBalance,
      deltaPercent: previousSnapshot.cashBalance > 0
        ? ((latestSnapshot.cashBalance - previousSnapshot.cashBalance) / previousSnapshot.cashBalance) * 100
        : 0,
      format: "currency",
    },
    {
      label: "Burn Rate",
      current: latestSnapshot.burnRateCalculated,
      previous: previousSnapshot.burnRateCalculated,
      delta: latestSnapshot.burnRateCalculated - previousSnapshot.burnRateCalculated,
      deltaPercent: previousSnapshot.burnRateCalculated > 0
        ? ((latestSnapshot.burnRateCalculated - previousSnapshot.burnRateCalculated) / previousSnapshot.burnRateCalculated) * 100
        : 0,
      format: "currency",
      invertColor: true,
    },
    {
      label: "Runway",
      current: latestSnapshot.runwayMonths,
      previous: previousSnapshot.runwayMonths,
      delta: latestSnapshot.runwayMonths - previousSnapshot.runwayMonths,
      deltaPercent: previousSnapshot.runwayMonths > 0
        ? ((latestSnapshot.runwayMonths - previousSnapshot.runwayMonths) / previousSnapshot.runwayMonths) * 100
        : 0,
      format: "months",
    },
    {
      label: "New Trials",
      current: latestSnapshot.newTrials,
      previous: previousSnapshot.newTrials,
      delta: latestSnapshot.newTrials - previousSnapshot.newTrials,
      deltaPercent: previousSnapshot.newTrials > 0
        ? ((latestSnapshot.newTrials - previousSnapshot.newTrials) / previousSnapshot.newTrials) * 100
        : 0,
      format: "number",
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <ArrowRight className="size-4 text-emerald-600" />
          Week-over-Week Comparison
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {metrics.map((metric, i) => {
            const isPositive = metric.invertColor
              ? metric.delta < 0
              : metric.delta > 0;
            const isNeutral = metric.delta === 0;
            const colorClass = isNeutral
              ? "text-muted-foreground"
              : isPositive
              ? "text-emerald-600 dark:text-emerald-400"
              : "text-rose-600 dark:text-rose-400";
            const bgClass = isNeutral
              ? "bg-muted/50"
              : isPositive
              ? "bg-emerald-50 dark:bg-emerald-950/20"
              : "bg-rose-50 dark:bg-rose-950/20";

            return (
              <motion.div
                key={metric.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
                className={`p-3 rounded-lg ${bgClass} space-y-1.5`}
              >
                <p className="text-xs font-medium text-muted-foreground">{metric.label}</p>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">
                    {formatValue(metric.previous, metric.format)}
                  </span>
                  <ArrowRight className="size-3 text-muted-foreground/50" />
                  <span className="text-xs font-semibold">{formatValue(metric.current, metric.format)}</span>
                </div>
                <div className={`flex items-center gap-1 ${colorClass}`}>
                  {isNeutral ? (
                    <Minus className="size-3" />
                  ) : isPositive ? (
                    <TrendingUp className="size-3" />
                  ) : (
                    <TrendingDown className="size-3" />
                  )}
                  <span className="text-xs font-medium">
                    {metric.delta > 0 ? "+" : ""}{formatValue(Math.abs(metric.delta), metric.format)}
                  </span>
                  <span className="text-[10px] opacity-70">
                    ({metric.deltaPercent > 0 ? "+" : ""}{metric.deltaPercent.toFixed(1)}%)
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
