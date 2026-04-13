"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Minus,
  DollarSign,
  Users,
  Clock,
  Flame,
  Wallet,
  Calendar,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FinancialSnapshot } from "./hooks";

interface PeriodComparisonProps {
  snapshots: FinancialSnapshot[];
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

interface MetricComparison {
  label: string;
  icon: React.ReactNode;
  iconBg: string;
  a: number;
  b: number;
  format: (v: number) => string;
  invertColor?: boolean; // true when lower is better (e.g., burn rate)
  unit?: string;
}

export function PeriodComparison({ snapshots }: PeriodComparisonProps) {
  const sortedSnapshots = useMemo(
    () => [...snapshots].sort((a, b) => a.date.localeCompare(b.date)),
    [snapshots]
  );

  const [periodA, setPeriodA] = useState<string>(sortedSnapshots.length > 1 ? sortedSnapshots[sortedSnapshots.length - 2]?.id || "" : "");
  const [periodB, setPeriodB] = useState<string>(sortedSnapshots.length > 0 ? sortedSnapshots[sortedSnapshots.length - 1]?.id || "" : "");

  const snapA = sortedSnapshots.find((s) => s.id === periodA);
  const snapB = sortedSnapshots.find((s) => s.id === periodB);

  const metrics: MetricComparison[] = snapA && snapB ? [
    {
      label: "MRR",
      icon: <DollarSign className="size-3.5" />,
      iconBg: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400",
      a: snapA.mrr,
      b: snapB.mrr,
      format: formatCurrency,
    },
    {
      label: "Active Subscriptions",
      icon: <Users className="size-3.5" />,
      iconBg: "bg-teal-100 dark:bg-teal-900/40 text-teal-600 dark:text-teal-400",
      a: snapA.activeSubscriptions,
      b: snapB.activeSubscriptions,
      format: (v) => v.toLocaleString(),
    },
    {
      label: "New Trials",
      icon: <Users className="size-3.5" />,
      iconBg: "bg-sky-100 dark:bg-sky-900/40 text-sky-600 dark:text-sky-400",
      a: snapA.newTrials,
      b: snapB.newTrials,
      format: (v) => v.toString(),
    },
    {
      label: "Churned",
      icon: <Flame className="size-3.5" />,
      iconBg: "bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400",
      a: snapA.churnedSubscriptions,
      b: snapB.churnedSubscriptions,
      format: (v) => v.toString(),
      invertColor: true,
    },
    {
      label: "Cash Balance",
      icon: <Wallet className="size-3.5" />,
      iconBg: "bg-slate-100 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400",
      a: snapA.cashBalance,
      b: snapB.cashBalance,
      format: formatCurrency,
    },
    {
      label: "Burn Rate",
      icon: <Flame className="size-3.5" />,
      iconBg: "bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400",
      a: snapA.burnRateCalculated,
      b: snapB.burnRateCalculated,
      format: formatCurrency,
      invertColor: true,
    },
    {
      label: "Runway",
      icon: <Clock className="size-3.5" />,
      iconBg: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400",
      a: snapA.runwayMonths,
      b: snapB.runwayMonths,
      format: (v) => `${v.toFixed(1)} mo`,
    },
    {
      label: "Churn Rate",
      icon: <Flame className="size-3.5" />,
      iconBg: "bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400",
      a: snapA.activeSubscriptions > 0 ? (snapA.churnedSubscriptions / snapA.activeSubscriptions) * 100 : 0,
      b: snapB.activeSubscriptions > 0 ? (snapB.churnedSubscriptions / snapB.activeSubscriptions) * 100 : 0,
      format: (v) => `${v.toFixed(2)}%`,
      invertColor: true,
    },
  ] : [];

  const getDelta = (a: number, b: number) => {
    if (a === 0) return { value: 0, percent: 0 };
    const delta = b - a;
    const percent = (delta / Math.abs(a)) * 100;
    return { value: delta, percent };
  };

  const getDeltaColor = (delta: ReturnType<typeof getDelta>, invert?: boolean) => {
    const isPositive = delta.percent > 0;
    const isNegative = delta.percent < 0;
    if (invert) {
      if (isPositive) return "text-rose-600 dark:text-rose-400";
      if (isNegative) return "text-emerald-600 dark:text-emerald-400";
    } else {
      if (isPositive) return "text-emerald-600 dark:text-emerald-400";
      if (isNegative) return "text-rose-600 dark:text-rose-400";
    }
    return "text-muted-foreground";
  };

  if (sortedSnapshots.length < 2) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center size-9 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 text-white shadow-md">
            <ArrowLeftRight className="size-4" />
          </div>
          <div>
            <CardTitle className="text-base">Period Comparison</CardTitle>
            <CardDescription>Compare two snapshots side by side</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Period selectors */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <Calendar className="size-3" /> Period A
            </label>
            <Select value={periodA} onValueChange={setPeriodA}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                {sortedSnapshots.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {new Date(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1">
              <Calendar className="size-3" /> Period B
            </label>
            <Select value={periodB} onValueChange={setPeriodB}>
              <SelectTrigger className="text-sm">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                {sortedSnapshots.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {new Date(s.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Comparison metrics */}
        {snapA && snapB && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {metrics.map((metric, index) => {
              const delta = getDelta(metric.a, metric.b);
              const deltaColor = getDeltaColor(delta, metric.invertColor);
              return (
                <motion.div
                  key={metric.label}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03, duration: 0.2 }}
                  className="rounded-lg border p-3"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`flex items-center justify-center size-6 rounded ${metric.iconBg}`}>
                      {metric.icon}
                    </div>
                    <span className="text-xs font-medium text-muted-foreground">{metric.label}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-muted-foreground">{metric.format(metric.a)}</span>
                      <ArrowLeftRight className="size-3 text-muted-foreground/50" />
                      <span className="font-medium">{metric.format(metric.b)}</span>
                    </div>
                    <div className={`flex items-center gap-0.5 text-xs font-medium ${deltaColor}`}>
                      {delta.percent > 0 ? (
                        <TrendingUp className="size-3" />
                      ) : delta.percent < 0 ? (
                        <TrendingDown className="size-3" />
                      ) : (
                        <Minus className="size-3" />
                      )}
                      {delta.percent > 0 ? "+" : ""}
                      {delta.percent.toFixed(1)}%
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {!snapA || !snapB && (
          <p className="text-sm text-muted-foreground text-center py-4">
            Select two periods above to compare
          </p>
        )}
      </CardContent>
    </Card>
  );
}
