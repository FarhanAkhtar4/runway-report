"use client";

import { motion } from "framer-motion";
import {
  DollarSign,
  Users,
  Target,
  TrendingUp,
  Clock,
  Calculator,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { FinancialSnapshot } from "./hooks";

// ── Metric calculation helpers ──────────────────────────────────────
function computeMetrics(snapshot: FinancialSnapshot) {
  const subs = Math.max(snapshot.activeSubscriptions, 1);
  const mrr = snapshot.mrr;
  const churned = snapshot.churnedSubscriptions;
  const newTrials = Math.max(snapshot.newTrials, 1);
  const burnRate = snapshot.burnRateCalculated;

  // Revenue per subscription
  const revPerSub = mrr / subs;

  // Churn rate (monthly)
  const churnRate = churned / subs;

  // Customer Lifetime Value (est): (MRR/subs) * (1/churnRate) * 12
  // If churn is 0, cap at 120 months
  const avgLifetimeMonths = churnRate > 0 ? Math.min(1 / churnRate, 120) : 120;
  const clv = revPerSub * avgLifetimeMonths;

  // Customer Acquisition Cost (est): simulate as (burnRate - MRR*0.3) / newTrials
  const cac = Math.max((burnRate - mrr * 0.3) / newTrials, 0);

  // LTV:CAC Ratio
  const ltvCacRatio = cac > 0 ? clv / cac : 0;

  // Payback Period (est): CAC / (MRR/subs)
  const paybackMonths = revPerSub > 0 ? cac / revPerSub : 0;

  return {
    revPerSub,
    clv,
    cac,
    ltvCacRatio,
    paybackMonths,
    churnRate,
  };
}

function formatCurrency(value: number): string {
  if (value >= 1000) {
    return `$${(value / 1000).toFixed(1)}K`;
  }
  return `$${value.toFixed(0)}`;
}

function ltvCacColor(ratio: number): string {
  if (ratio >= 3) return "text-emerald-600 dark:text-emerald-400";
  if (ratio >= 1) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

function ltvCacBg(ratio: number): string {
  if (ratio >= 3)
    return "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400";
  if (ratio >= 1)
    return "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400";
  return "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400";
}

// ── Props ───────────────────────────────────────────────────────────
interface UnitEconomicsProps {
  latestSnapshot: FinancialSnapshot | null;
}

// ── Component ───────────────────────────────────────────────────────
export function UnitEconomics({ latestSnapshot }: UnitEconomicsProps) {
  if (!latestSnapshot) return null;

  const metrics = computeMetrics(latestSnapshot);

  const items = [
    {
      id: "rev-per-sub",
      icon: <DollarSign className="size-4" />,
      iconBg:
        "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
      label: "Revenue per Subscription",
      value: formatCurrency(metrics.revPerSub),
      description: "MRR ÷ Active Subscriptions",
    },
    {
      id: "clv",
      icon: <Users className="size-4" />,
      iconBg:
        "bg-sky-100 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400",
      label: "Customer Lifetime Value",
      value: formatCurrency(metrics.clv),
      description: "ARPU × Avg Lifetime",
    },
    {
      id: "cac",
      icon: <Target className="size-4" />,
      iconBg:
        "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400",
      label: "Customer Acquisition Cost",
      value: formatCurrency(metrics.cac),
      description: "Est. from burn & trials",
    },
    {
      id: "ltv-cac",
      icon: <TrendingUp className="size-4" />,
      iconBg: ltvCacBg(metrics.ltvCacRatio),
      label: "LTV:CAC Ratio",
      value: metrics.ltvCacRatio.toFixed(1) + "x",
      valueColor: ltvCacColor(metrics.ltvCacRatio),
      description:
        metrics.ltvCacRatio >= 3
          ? "Healthy — strong unit economics"
          : metrics.ltvCacRatio >= 1
          ? "Moderate — room to optimize"
          : "Weak — review acquisition spend",
    },
    {
      id: "payback",
      icon: <Clock className="size-4" />,
      iconBg:
        "bg-violet-100 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400",
      label: "Payback Period",
      value: metrics.paybackMonths.toFixed(1) + " mo",
      description: "CAC ÷ Monthly ARPU",
    },
    {
      id: "churn-rate",
      icon: <Calculator className="size-4" />,
      iconBg:
        metrics.churnRate > 0.04
          ? "bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400"
          : metrics.churnRate > 0.025
          ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
          : "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400",
      label: "Churn Rate",
      value: (metrics.churnRate * 100).toFixed(1) + "%",
      description: "Churned ÷ Active Subscriptions",
    },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Calculator className="size-4 text-muted-foreground" />
          Unit Economics
        </CardTitle>
        <CardDescription>
          Revenue growth & key unit metrics
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {items.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
              className="flex flex-col gap-2 p-3 rounded-lg border bg-card hover:bg-accent/30 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div
                  className={`flex items-center justify-center size-7 rounded-md shrink-0 ${item.iconBg}`}
                >
                  {item.icon}
                </div>
                <span className="text-[11px] font-medium text-muted-foreground leading-tight">
                  {item.label}
                </span>
              </div>
              <p
                className={`text-lg font-bold tracking-tight ${
                  item.valueColor || "text-foreground"
                }`}
              >
                {item.value}
              </p>
              <p className="text-[10px] text-muted-foreground/70 leading-snug">
                {item.description}
              </p>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
