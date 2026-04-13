"use client";

import { motion } from "framer-motion";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Clock,
  Flame,
  DollarSign,
  Shield,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { FinancialSnapshot } from "./hooks";

interface FinancialBenchmarksProps {
  latestSnapshot: FinancialSnapshot;
  previousSnapshot: FinancialSnapshot | null;
  mrrTrend: number | null;
}

interface BenchmarkRow {
  id: string;
  label: string;
  yourValue: number;
  yourFormatted: string;
  benchmarkValue: number;
  benchmarkFormatted: string;
  icon: React.ReactNode;
  // How to interpret: "higher-is-better" or "lower-is-better"
  direction: "higher" | "lower";
}

function getStatus(
  yourValue: number,
  benchmarkValue: number,
  direction: "higher" | "lower"
): "green" | "amber" | "red" {
  if (direction === "higher") {
    if (yourValue >= benchmarkValue) return "green";
    if (yourValue >= benchmarkValue * 0.7) return "amber";
    return "red";
  } else {
    if (yourValue <= benchmarkValue) return "green";
    if (yourValue <= benchmarkValue * 1.3) return "amber";
    return "red";
  }
}

function statusColors(status: "green" | "amber" | "red") {
  switch (status) {
    case "green":
      return {
        iconBg: "bg-emerald-100 dark:bg-emerald-900/40",
        iconColor: "text-emerald-600 dark:text-emerald-400",
        barBg: "bg-emerald-500 dark:bg-emerald-400",
        trackBg: "bg-emerald-100 dark:bg-emerald-900/30",
        label: "Above benchmark",
        labelColor: "text-emerald-600 dark:text-emerald-400",
      };
    case "amber":
      return {
        iconBg: "bg-amber-100 dark:bg-amber-900/40",
        iconColor: "text-amber-600 dark:text-amber-400",
        barBg: "bg-amber-500 dark:bg-amber-400",
        trackBg: "bg-amber-100 dark:bg-amber-900/30",
        label: "Near benchmark",
        labelColor: "text-amber-600 dark:text-amber-400",
      };
    case "red":
      return {
        iconBg: "bg-rose-100 dark:bg-rose-900/40",
        iconColor: "text-rose-600 dark:text-rose-400",
        barBg: "bg-rose-500 dark:bg-rose-400",
        trackBg: "bg-rose-100 dark:bg-rose-900/30",
        label: "Below benchmark",
        labelColor: "text-rose-600 dark:text-rose-400",
      };
  }
}

export function FinancialBenchmarks({
  latestSnapshot,
  previousSnapshot,
  mrrTrend,
}: FinancialBenchmarksProps) {
  const s = latestSnapshot;
  const churnRate =
    s.activeSubscriptions > 0
      ? (s.churnedSubscriptions / s.activeSubscriptions) * 100
      : 0;
  const burnMultiple =
    s.mrr > 0 ? s.burnRateCalculated / s.mrr : 0;
  const revPerEmployee = s.mrr / Math.max(s.activeSubscriptions, 1) * 50;
  const cashRunwayCoverage =
    s.burnRateCalculated > 0
      ? s.cashBalance / s.burnRateCalculated
      : s.runwayMonths;

  const benchmarks: BenchmarkRow[] = [
    {
      id: "mrr-growth",
      label: "MRR Growth Rate",
      yourValue: mrrTrend ?? 0,
      yourFormatted: mrrTrend != null ? `${mrrTrend.toFixed(1)}%/mo` : "N/A",
      benchmarkValue: 5,
      benchmarkFormatted: ">5%/mo",
      icon: <TrendingUp className="size-4" />,
      direction: "higher",
    },
    {
      id: "churn-rate",
      label: "Churn Rate",
      yourValue: churnRate,
      yourFormatted: `${churnRate.toFixed(1)}%`,
      benchmarkValue: 3,
      benchmarkFormatted: "<3%",
      icon: <TrendingDown className="size-4" />,
      direction: "lower",
    },
    {
      id: "runway",
      label: "Runway",
      yourValue: s.runwayMonths,
      yourFormatted: `${s.runwayMonths.toFixed(1)} mo`,
      benchmarkValue: 12,
      benchmarkFormatted: ">12 months",
      icon: <Clock className="size-4" />,
      direction: "higher",
    },
    {
      id: "burn-multiple",
      label: "Burn Multiple",
      yourValue: burnMultiple,
      yourFormatted: burnMultiple.toFixed(2) + "x",
      benchmarkValue: 1.5,
      benchmarkFormatted: "<1.5x",
      icon: <Flame className="size-4" />,
      direction: "lower",
    },
    {
      id: "rev-per-employee",
      label: "Revenue per Employee",
      yourValue: revPerEmployee,
      yourFormatted:
        revPerEmployee >= 1000
          ? `$${(revPerEmployee / 1000).toFixed(1)}K/yr`
          : `$${revPerEmployee.toFixed(0)}/yr`,
      benchmarkValue: 150000,
      benchmarkFormatted: ">$150K/yr",
      icon: <DollarSign className="size-4" />,
      direction: "higher",
    },
    {
      id: "cash-coverage",
      label: "Cash Runway Coverage",
      yourValue: cashRunwayCoverage,
      yourFormatted: `${cashRunwayCoverage.toFixed(1)} months`,
      benchmarkValue: 6,
      benchmarkFormatted: ">6 months",
      icon: <Shield className="size-4" />,
      direction: "higher",
    },
  ];

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-teal-400/20 rounded-lg blur-md" />
            <div className="relative flex items-center justify-center size-9 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 shadow-md">
              <BarChart3 className="size-4 text-white" />
            </div>
          </div>
          <div>
            <CardTitle className="text-base">Industry Benchmarks</CardTitle>
            <CardDescription>
              How you compare to SaaS industry standards
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {benchmarks.map((b, i) => {
          const status = getStatus(b.yourValue, b.benchmarkValue, b.direction);
          const colors = statusColors(status);

          // Calculate progress bar width
          // For "higher" direction: progress = yourValue / (benchmarkValue * 1.5), capped
          // For "lower" direction: progress = benchmarkValue / (yourValue * 1.5), capped
          let barWidth: number;
          let markerPosition: number;

          if (b.direction === "higher") {
            barWidth = Math.min(
              100,
              (b.yourValue / (b.benchmarkValue * 1.5)) * 100
            );
            markerPosition = Math.min(
              100,
              (b.benchmarkValue / (b.benchmarkValue * 1.5)) * 100
            );
          } else {
            // For lower-is-better metrics, invert: full bar if you're well below
            const ratio =
              b.benchmarkValue > 0
                ? b.benchmarkValue / Math.max(b.yourValue, 0.01)
                : 1;
            barWidth = Math.min(100, ratio * 60);
            markerPosition = 60; // benchmark is at 60% mark
          }

          return (
            <motion.div
              key={b.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08, duration: 0.35 }}
              className="space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex items-center justify-center size-7 rounded-md shrink-0 ${colors.iconBg} ${colors.iconColor}`}
                  >
                    {b.icon}
                  </div>
                  <div>
                    <span className="text-sm font-medium text-foreground">
                      {b.label}
                    </span>
                    <span className="text-xs text-muted-foreground ml-2">
                      You: {b.yourFormatted}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-medium ${colors.labelColor}`}>
                    {b.benchmarkFormatted}
                  </span>
                </div>
              </div>

              {/* Progress bar with marker */}
              <div className="relative h-2 rounded-full overflow-hidden bg-muted">
                {/* Fill bar */}
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${barWidth}%` }}
                  transition={{
                    delay: i * 0.08 + 0.15,
                    duration: 0.6,
                    ease: "easeOut",
                  }}
                  className={`absolute inset-y-0 left-0 rounded-full ${colors.barBg}`}
                />

                {/* Benchmark marker */}
                <div
                  className="absolute inset-y-0 w-0.5 bg-foreground/40 dark:bg-foreground/30"
                  style={{ left: `${markerPosition}%` }}
                />

                {/* Benchmark marker label dot */}
                <div
                  className="absolute top-1/2 -translate-y-1/2 size-2.5 rounded-full border-2 border-background bg-foreground/50 dark:bg-foreground/40"
                  style={{ left: `${markerPosition}%`, transform: "translate(-50%, -50%)" }}
                />
              </div>

              {/* Status label */}
              <p className={`text-[10px] font-medium ${colors.labelColor}`}>
                {colors.label}
              </p>
            </motion.div>
          );
        })}

        {/* Footer note */}
        <div className="pt-2 border-t">
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <Users className="size-3" />
            <span>
              Benchmarks based on median SaaS metrics for bootstrapped companies
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
