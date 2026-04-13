"use client";

import { motion } from "framer-motion";
import {
  DollarSign,
  Users,
  Clock,
  Flame,
  Wallet,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { FinancialSnapshot } from "./hooks";
import { Sparkline } from "./sparkline";
import { useAnimatedCounter } from "./use-animated-counter";

interface KpiCardsProps {
  latestSnapshot: FinancialSnapshot | null;
  previousSnapshot: FinancialSnapshot | null;
  mrrTrend: number | null;
  subscriptionTrend: number | null;
  recentSnapshots?: FinancialSnapshot[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

function formatCurrency(value: number): string {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
  return `$${value.toFixed(0)}`;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat().format(value);
}

function getRunwayColor(months: number): string {
  if (months > 6) return "text-emerald-600 dark:text-emerald-400";
  if (months >= 3) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

function getRunwayBg(months: number): string {
  if (months > 6) return "bg-emerald-50 dark:bg-emerald-950/30";
  if (months >= 3) return "bg-amber-50 dark:bg-amber-950/30";
  return "bg-rose-50 dark:bg-rose-950/30";
}

function getRunwayBorder(months: number): string {
  if (months > 6) return "border-emerald-200 dark:border-emerald-800";
  if (months >= 3) return "border-amber-200 dark:border-amber-800";
  return "border-rose-200 dark:border-rose-800";
}

function getRunwayGlow(months: number): string {
  if (months > 6) return "shadow-emerald-200/50 dark:shadow-emerald-900/20";
  if (months >= 3) return "shadow-amber-200/50 dark:shadow-amber-900/20";
  return "shadow-rose-200/50 dark:shadow-rose-900/20";
}

function getRunwayIcon(months: number): string {
  if (months > 6) return "🟢";
  if (months >= 3) return "🟡";
  return "🔴";
}

// Decorative gradient accent for each card type
function getCardGradient(title: string): string {
  switch (title) {
    case "Monthly Recurring Revenue":
      return "from-emerald-500/5 to-transparent";
    case "Active Subscriptions":
      return "from-teal-500/5 to-transparent";
    case "Runway Months":
      return "from-amber-500/5 to-transparent";
    case "Monthly Burn Rate":
      return "from-orange-500/5 to-transparent";
    case "Cash Balance":
      return "from-slate-500/5 to-transparent";
    default:
      return "from-transparent to-transparent";
  }
}

interface KpiCardData {
  title: string;
  value: string;
  rawValue: number;
  trend: number | null;
  icon: React.ReactNode;
  iconBg: string;
  suffix?: string;
  special?: "runway";
  runwayMonths?: number;
  sparklineKey?: "mrr" | "activeSubscriptions" | "cashBalance" | "burnRateCalculated" | "runwayMonths";
  sparklineColor?: string;
}

export function KpiCards({
  latestSnapshot,
  previousSnapshot,
  mrrTrend,
  subscriptionTrend,
  recentSnapshots = [],
}: KpiCardsProps) {
  if (!latestSnapshot) return null;

  const burnTrend = previousSnapshot
    ? ((latestSnapshot.burnRateCalculated - previousSnapshot.burnRateCalculated) /
        previousSnapshot.burnRateCalculated) *
      100
    : null;

  const cashTrend = previousSnapshot
    ? ((latestSnapshot.cashBalance - previousSnapshot.cashBalance) /
        previousSnapshot.cashBalance) *
      100
    : null;

  const cards: KpiCardData[] = [
    {
      title: "Monthly Recurring Revenue",
      value: formatCurrency(latestSnapshot.mrr),
      rawValue: latestSnapshot.mrr,
      trend: mrrTrend,
      icon: <DollarSign className="size-4" />,
      iconBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
      sparklineKey: "mrr",
      sparklineColor: "#059669",
    },
    {
      title: "Active Subscriptions",
      value: formatNumber(latestSnapshot.activeSubscriptions),
      rawValue: latestSnapshot.activeSubscriptions,
      trend: subscriptionTrend,
      icon: <Users className="size-4" />,
      iconBg: "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300",
      sparklineKey: "activeSubscriptions",
      sparklineColor: "#0d9488",
    },
    {
      title: "Runway Months",
      value: latestSnapshot.runwayMonths.toFixed(1),
      rawValue: latestSnapshot.runwayMonths,
      trend: null,
      icon: <Clock className="size-4" />,
      iconBg: getRunwayBg(latestSnapshot.runwayMonths) +
        " " +
        getRunwayColor(latestSnapshot.runwayMonths),
      suffix: "months",
      special: "runway",
      runwayMonths: latestSnapshot.runwayMonths,
      sparklineKey: "runwayMonths",
      sparklineColor: latestSnapshot.runwayMonths > 6 ? "#059669" : latestSnapshot.runwayMonths >= 3 ? "#d97706" : "#e11d48",
    },
    {
      title: "Monthly Burn Rate",
      value: formatCurrency(latestSnapshot.burnRateCalculated),
      rawValue: latestSnapshot.burnRateCalculated,
      trend: burnTrend,
      icon: <Flame className="size-4" />,
      iconBg: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
      sparklineKey: "burnRateCalculated",
      sparklineColor: "#d97706",
    },
    {
      title: "Cash Balance",
      value: formatCurrency(latestSnapshot.cashBalance),
      rawValue: latestSnapshot.cashBalance,
      trend: cashTrend,
      icon: <Wallet className="size-4" />,
      iconBg: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
      sparklineKey: "cashBalance",
      sparklineColor: "#475569",
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
    >
      {cards.map((card) => {
        const isRunway = card.special === "runway" && card.runwayMonths !== undefined;
        const runwayMonths = card.runwayMonths || 0;
        const gradient = getCardGradient(card.title);

        return (
          <motion.div key={card.title} variants={itemVariants} whileHover={{ y: -2 }}>
            <Card
              className={`relative overflow-hidden transition-all duration-200 hover:shadow-lg metric-accent-top ${
                isRunway
                  ? `${getRunwayBorder(runwayMonths)} shadow-md ${getRunwayGlow(runwayMonths)}`
                  : "hover:shadow-md"
              }`}
            >
              {/* Decorative gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${gradient} pointer-events-none`} />

              {/* Runway card pulse indicator */}
              {isRunway && runwayMonths < 6 && (
                <div className={`absolute top-2 right-2 size-2 rounded-full animate-pulse ${
                  runwayMonths < 3 ? "bg-rose-500" : "bg-amber-500"
                }`} />
              )}

              <CardContent className="p-4 sm:p-5 relative">
                <div className="flex items-start justify-between">
                  <div className="space-y-2 flex-1 min-w-0">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                      {card.title}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <AnimatedValue value={card.rawValue} format={card.title} fallback={card.value} />
                      {card.suffix && (
                        <span className="text-xs text-muted-foreground">
                          {card.suffix}
                        </span>
                      )}
                    </div>
                    {card.trend !== null && (
                      <div className="flex items-center gap-1">
                        {card.trend > 0 ? (
                          <TrendingUp className="size-3 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <TrendingDown className="size-3 text-rose-600 dark:text-rose-400" />
                        )}
                        <span
                          className={`text-xs font-medium ${
                            card.title === "Monthly Burn Rate"
                              ? card.trend > 0
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-emerald-600 dark:text-emerald-400"
                              : card.trend > 0
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {card.trend > 0 ? "+" : ""}
                          {card.trend.toFixed(1)}%
                        </span>
                        <span className="text-xs text-muted-foreground">
                          vs last week
                        </span>
                      </div>
                    )}
                    {isRunway && (
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs">{getRunwayIcon(runwayMonths)}</span>
                        <span
                          className={`text-xs font-medium ${getRunwayColor(runwayMonths)}`}
                        >
                          {runwayMonths > 6
                            ? "Healthy"
                            : runwayMonths >= 3
                            ? "Caution"
                            : "Critical"}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className={`flex items-center justify-center size-9 rounded-lg ${card.iconBg}`}>
                      {card.icon}
                    </div>
                    {card.sparklineKey && recentSnapshots.length > 1 && (
                      <Sparkline
                        snapshots={recentSnapshots}
                        dataKey={card.sparklineKey}
                        color={card.sparklineColor}
                        width={72}
                        height={24}
                      />
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

/** Animated value display that counts up from 0 */
function AnimatedValue({ value, format, fallback }: { value: number; format: string; fallback: string }) {
  const animated = useAnimatedCounter(value, 800, true);

  if (format === "Monthly Recurring Revenue" || format === "Monthly Burn Rate" || format === "Cash Balance") {
    if (animated >= 1000000) return <span className="text-2xl font-bold tracking-tight">${(animated / 1000000).toFixed(1)}M</span>;
    if (animated >= 1000) return <span className="text-2xl font-bold tracking-tight">${(animated / 1000).toFixed(1)}K</span>;
    return <span className="text-2xl font-bold tracking-tight">${animated.toFixed(0)}</span>;
  }

  if (format === "Active Subscriptions") {
    return <span className="text-2xl font-bold tracking-tight">{Math.round(animated).toLocaleString()}</span>;
  }

  if (format === "Runway Months") {
    return <span className="text-2xl font-bold tracking-tight">{animated.toFixed(1)}</span>;
  }

  return <span className="text-2xl font-bold tracking-tight">{fallback}</span>;
}

export function KpiCardsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i}>
          <CardContent className="p-4 sm:p-5">
            <div className="space-y-3">
              <div className="h-3 w-24 bg-accent rounded animate-pulse" />
              <div className="h-7 w-28 bg-accent rounded animate-pulse" />
              <div className="h-3 w-20 bg-accent rounded animate-pulse" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
