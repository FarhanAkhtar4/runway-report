"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  TrendingUp,
  Sliders,
  DollarSign,
  Flame,
  Users,
  CheckCircle2,
  AlertTriangle,
  Clock,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts";
import type { FinancialSnapshot } from "./hooks";

// ── Props ───────────────────────────────────────────────────────────
interface RevenueProjectionProps {
  latestSnapshot: FinancialSnapshot | null;
}

// ── Helpers ─────────────────────────────────────────────────────────
function formatCurrency(value: number): string {
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`;
  }
  return `$${value.toFixed(0)}`;
}

function formatFullCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Project MRR over N months given parameters.
 * MRR_t = MRR_{t-1} * (1 + growthRate - churnRate) + newMrrPerMonth
 */
function projectMrr(
  startingMrr: number,
  growthRate: number, // as decimal (e.g., 0.05 for 5%)
  churnRate: number,  // as decimal (e.g., 0.02 for 2%)
  newMrrPerMonth: number,
  months: number
): number[] {
  const mrr: number[] = [startingMrr];
  for (let i = 1; i <= months; i++) {
    const prev = mrr[i - 1];
    const next = prev * (1 + growthRate - churnRate) + newMrrPerMonth;
    mrr.push(Math.max(next, 0));
  }
  return mrr;
}

// ── Component ───────────────────────────────────────────────────────
export function RevenueProjection({ latestSnapshot }: RevenueProjectionProps) {
  // Derive sensible defaults from snapshot data
  const defaultGrowthRate = useMemo(() => {
    if (!latestSnapshot) return 5;
    // Estimate monthly growth from MRR data (rough: use ~4-8% range)
    return Math.min(20, Math.max(0, 5));
  }, [latestSnapshot]);

  const defaultChurnRate = useMemo(() => {
    if (!latestSnapshot) return 2;
    const churn = (latestSnapshot.churnedSubscriptions / Math.max(latestSnapshot.activeSubscriptions, 1)) * 100;
    return Math.min(10, Math.max(0, Math.round(churn * 4) / 4)); // snap to 0.25
  }, [latestSnapshot]);

  const defaultExpenses = useMemo(() => {
    if (!latestSnapshot) return 50000;
    return Math.min(200000, Math.max(20000, Math.round(latestSnapshot.burnRateCalculated / 1000) * 1000));
  }, [latestSnapshot]);

  const defaultNewMrr = useMemo(() => {
    if (!latestSnapshot) return 5000;
    // Estimate from trial conversion: newTrials * ARPU
    const arpu = latestSnapshot.mrr / Math.max(latestSnapshot.activeSubscriptions, 1);
    const est = latestSnapshot.newTrials * arpu * 0.3; // assume 30% trial conversion
    return Math.min(50000, Math.max(0, Math.round(est / 500) * 500));
  }, [latestSnapshot]);

  // Slider state
  const [growthRate, setGrowthRate] = useState(defaultGrowthRate);
  const [churnRate, setChurnRate] = useState(defaultChurnRate);
  const [monthlyExpenses, setMonthlyExpenses] = useState(defaultExpenses);
  const [newMrrPerMonth, setNewMrrPerMonth] = useState(defaultNewMrr);

  const startingMrr = latestSnapshot?.mrr ?? 45000;

  // Projection calculations
  const projectionData = useMemo(() => {
    const baseGrowth = growthRate / 100;
    const baseChurn = churnRate / 100;

    // Optimistic: growth +2%, churn -1%
    const optimisticMrr = projectMrr(
      startingMrr,
      Math.max(0, baseGrowth + 0.02),
      Math.max(0, baseChurn - 0.01),
      newMrrPerMonth,
      12
    );

    // Base case: slider values
    const baseMrr = projectMrr(
      startingMrr,
      baseGrowth,
      baseChurn,
      newMrrPerMonth,
      12
    );

    // Conservative: growth -2%, churn +1%
    const conservativeMrr = projectMrr(
      startingMrr,
      Math.max(0, baseGrowth - 0.02),
      Math.min(1, baseChurn + 0.01),
      newMrrPerMonth * 0.7, // assume lower new MRR too
      12
    );

    const data = [];
    for (let i = 0; i <= 12; i++) {
      data.push({
        month: i === 0 ? "Now" : `Mo ${i}`,
        optimistic: Math.round(optimisticMrr[i]),
        base: Math.round(baseMrr[i]),
        conservative: Math.round(conservativeMrr[i]),
      });
    }
    return data;
  }, [growthRate, churnRate, monthlyExpenses, newMrrPerMonth, startingMrr]);

  // Summary calculations
  const summary = useMemo(() => {
    const baseFinalMrr = projectionData[12]?.base ?? startingMrr;
    const conservativeMrrs = projectionData.map((d) => d.conservative);

    // Months to break even: first month where MRR >= expenses
    const breakEvenMonth = projectionData.findIndex(
      (d) => d.base >= monthlyExpenses
    );
    const alreadyProfitable = startingMrr >= monthlyExpenses;

    // Runway at current pace: how many months until cash runs out
    // Simplified: starting cash / (expenses - MRR) per month
    const startingCash = latestSnapshot?.cashBalance ?? 200000;
    let runwayMonths: number;
    if (monthlyExpenses <= startingMrr) {
      // Already profitable — runway is effectively infinite
      runwayMonths = 999;
    } else {
      const monthlyNetBurn = monthlyExpenses - startingMrr;
      // Account for MRR growth over time
      let cash = startingCash;
      let mrr = startingMrr;
      runwayMonths = 0;
      for (let i = 0; i < 120; i++) {
        const netBurn = monthlyExpenses - mrr;
        if (netBurn <= 0) {
          runwayMonths = 999;
          break;
        }
        cash -= netBurn;
        if (cash <= 0) break;
        runwayMonths++;
        mrr = mrr * (1 + growthRate / 100 - churnRate / 100) + newMrrPerMonth;
      }
    }

    return {
      projectedMrr: baseFinalMrr,
      breakEvenMonth,
      alreadyProfitable,
      runwayMonths,
    };
  }, [projectionData, monthlyExpenses, startingMrr, latestSnapshot, growthRate, churnRate, newMrrPerMonth]);

  // Slider config
  const sliders = [
    {
      id: "growth-rate",
      label: "MRR Growth Rate",
      unit: "%/mo",
      value: growthRate,
      min: 0,
      max: 20,
      step: 0.5,
      onChange: (v: number) => setGrowthRate(v),
      formatValue: (v: number) => `${v.toFixed(1)}%`,
      icon: <TrendingUp className="size-3.5" />,
      color: "emerald",
    },
    {
      id: "churn-rate",
      label: "Monthly Churn Rate",
      unit: "%/mo",
      value: churnRate,
      min: 0,
      max: 10,
      step: 0.25,
      onChange: (v: number) => setChurnRate(v),
      formatValue: (v: number) => `${v.toFixed(2)}%`,
      icon: <Flame className="size-3.5" />,
      color: "rose",
    },
    {
      id: "expenses",
      label: "Monthly Expenses",
      unit: "",
      value: monthlyExpenses,
      min: 20000,
      max: 200000,
      step: 1000,
      onChange: (v: number) => setMonthlyExpenses(v),
      formatValue: (v: number) => formatCurrency(v),
      icon: <DollarSign className="size-3.5" />,
      color: "amber",
    },
    {
      id: "new-mrr",
      label: "New MRR per Month",
      unit: "",
      value: newMrrPerMonth,
      min: 0,
      max: 50000,
      step: 500,
      onChange: (v: number) => setNewMrrPerMonth(v),
      formatValue: (v: number) => formatCurrency(v),
      icon: <Users className="size-3.5" />,
      color: "sky",
    },
  ];

  const colorMap: Record<string, { thumb: string; range: string; bg: string }> = {
    emerald: {
      thumb: "border-emerald-500",
      range: "bg-emerald-500",
      bg: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
    },
    rose: {
      thumb: "border-rose-500",
      range: "bg-rose-500",
      bg: "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400",
    },
    amber: {
      thumb: "border-amber-500",
      range: "bg-amber-500",
      bg: "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
    },
    sky: {
      thumb: "border-sky-500",
      range: "bg-sky-500",
      bg: "bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400",
    },
  };

  return (
    <Card className="overflow-hidden gradient-border">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Calculator className="size-4 text-muted-foreground" />
          Revenue Projection Calculator
        </CardTitle>
        <CardDescription>
          Scenario modeling — adjust parameters to project 12-month revenue runway
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Inputs Section (left) */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center gap-2 mb-1">
              <Sliders className="size-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Parameters
              </span>
            </div>
            {sliders.map((slider, i) => {
              const colors = colorMap[slider.color];
              return (
                <motion.div
                  key={slider.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08, duration: 0.3 }}
                  className="space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div
                        className={`flex items-center justify-center size-6 rounded-md ${colors.bg}`}
                      >
                        {slider.icon}
                      </div>
                      <span className="text-sm font-medium text-foreground">
                        {slider.label}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-foreground tabular-nums">
                      {slider.formatValue(slider.value)}
                    </span>
                  </div>
                  <Slider
                    value={[slider.value]}
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    onValueChange={([v]) => slider.onChange(v)}
                    className="[&_[data-slot=slider-range]]:bg-emerald-500 [&_[data-slot=slider-thumb]]:border-emerald-500"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground/60 tabular-nums">
                    <span>{slider.formatValue(slider.min)}</span>
                    <span>{slider.formatValue(slider.max)}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Projection Chart (right) */}
          <div className="lg:col-span-3 space-y-4">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={projectionData}
                  margin={{ top: 5, right: 10, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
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
                    formatter={(value: number, name: string) => {
                      const labels: Record<string, string> = {
                        optimistic: "Optimistic",
                        base: "Base Case",
                        conservative: "Conservative",
                      };
                      return [formatFullCurrency(value), labels[name] ?? name];
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "12px" }}
                  />
                  <ReferenceLine
                    y={monthlyExpenses}
                    stroke="#f59e0b"
                    strokeDasharray="6 3"
                    strokeWidth={1.5}
                    label={{
                      value: "Break-even",
                      position: "right",
                      fill: "#f59e0b",
                      fontSize: 11,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="optimistic"
                    name="Optimistic"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="4 2"
                  />
                  <Line
                    type="monotone"
                    dataKey="base"
                    name="Base Case"
                    stroke="#059669"
                    strokeWidth={2.5}
                    dot={{ r: 2 }}
                    activeDot={{ r: 5 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="conservative"
                    name="Conservative"
                    stroke="#f59e0b"
                    strokeWidth={2}
                    dot={false}
                    strokeDasharray="4 2"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Summary Section */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-start gap-3 p-3 rounded-lg border bg-card"
              >
                <div className="flex items-center justify-center size-8 rounded-md bg-emerald-100 dark:bg-emerald-900/30 shrink-0">
                  <TrendingUp className="size-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Projected MRR (12mo)
                  </p>
                  <p className="text-base font-bold text-foreground tabular-nums">
                    {formatFullCurrency(summary.projectedMrr)}
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex items-start gap-3 p-3 rounded-lg border bg-card"
              >
                <div className="flex items-center justify-center size-8 rounded-md shrink-0">
                  {summary.alreadyProfitable ? (
                    <div className="size-8 rounded-md bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                      <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                    </div>
                  ) : (
                    <div className="size-8 rounded-md bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
                      <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Months to Break Even
                  </p>
                  <p className="text-base font-bold text-foreground tabular-nums">
                    {summary.alreadyProfitable
                      ? "Already profitable!"
                      : summary.breakEvenMonth === -1
                      ? "> 12 months"
                      : `${summary.breakEvenMonth} months`}
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex items-start gap-3 p-3 rounded-lg border bg-card"
              >
                <div className="flex items-center justify-center size-8 rounded-md bg-sky-100 dark:bg-sky-900/30 shrink-0">
                  <Clock className="size-4 text-sky-600 dark:text-sky-400" />
                </div>
                <div>
                  <p className="text-[11px] font-medium text-muted-foreground">
                    Runway at Current Pace
                  </p>
                  <p className="text-base font-bold text-foreground tabular-nums">
                    {summary.runwayMonths >= 999
                      ? "∞ (Profitable)"
                      : `${summary.runwayMonths} months`}
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
