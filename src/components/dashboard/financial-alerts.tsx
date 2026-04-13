"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  TrendingDown,
  Clock,
  Zap,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { FinancialSnapshot } from "./hooks";
import { useState } from "react";

interface Alert {
  id: string;
  type: "critical" | "warning" | "info";
  title: string;
  description: string;
  icon: React.ReactNode;
}

function generateAlerts(
  latestSnapshot: FinancialSnapshot | null,
  previousSnapshot: FinancialSnapshot | null
): Alert[] {
  if (!latestSnapshot) return [];

  const alerts: Alert[] = [];

  // Runway alerts
  if (latestSnapshot.runwayMonths < 3) {
    alerts.push({
      id: "runway-critical",
      type: "critical",
      title: "Runway Critical",
      description: `Only ${latestSnapshot.runwayMonths.toFixed(1)} months of runway remaining. Immediate action required.`,
      icon: <AlertTriangle className="size-4" />,
    });
  } else if (latestSnapshot.runwayMonths < 6) {
    alerts.push({
      id: "runway-warning",
      type: "warning",
      title: "Runway Caution",
      description: `${latestSnapshot.runwayMonths.toFixed(1)} months of runway. Consider reducing burn rate.`,
      icon: <Clock className="size-4" />,
    });
  }

  // Churn spike
  if (latestSnapshot.activeSubscriptions > 0) {
    const churnRate = (latestSnapshot.churnedSubscriptions / latestSnapshot.activeSubscriptions) * 100;
    if (churnRate > 4) {
      alerts.push({
        id: "churn-spike",
        type: "critical",
        title: "Churn Spike",
        description: `${churnRate.toFixed(1)}% churn rate this week (${latestSnapshot.churnedSubscriptions} subs). Investigate immediately.`,
        icon: <TrendingDown className="size-4" />,
      });
    } else if (churnRate > 2.5) {
      alerts.push({
        id: "churn-elevated",
        type: "warning",
        title: "Elevated Churn",
        description: `${churnRate.toFixed(1)}% churn rate. Watch for patterns in cancellations.`,
        icon: <TrendingDown className="size-4" />,
      });
    }
  }

  // Burn rate increasing
  if (previousSnapshot && previousSnapshot.burnRateCalculated > 0) {
    const burnIncrease = ((latestSnapshot.burnRateCalculated - previousSnapshot.burnRateCalculated) / previousSnapshot.burnRateCalculated) * 100;
    if (burnIncrease > 10) {
      alerts.push({
        id: "burn-spike",
        type: "warning",
        title: "Burn Rate Spike",
        description: `Burn rate increased ${burnIncrease.toFixed(1)}% vs last week. Review expenses.`,
        icon: <Zap className="size-4" />,
      });
    }
  }

  // MRR decline
  if (previousSnapshot && previousSnapshot.mrr > latestSnapshot.mrr) {
    const mrrDrop = ((previousSnapshot.mrr - latestSnapshot.mrr) / previousSnapshot.mrr) * 100;
    if (mrrDrop > 2) {
      alerts.push({
        id: "mrr-decline",
        type: "critical",
        title: "MRR Decline",
        description: `MRR dropped ${mrrDrop.toFixed(1)}% this week. Revenue contraction detected.`,
        icon: <TrendingDown className="size-4" />,
      });
    }
  }

  // Positive: no alerts
  if (alerts.length === 0) {
    alerts.push({
      id: "all-clear",
      type: "info",
      title: "All Clear",
      description: "No critical financial alerts. Your metrics look healthy this week.",
      icon: <Zap className="size-4" />,
    });
  }

  return alerts;
}

const alertStyles = {
  critical: {
    bg: "bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800",
    iconBg: "bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400",
    titleColor: "text-rose-800 dark:text-rose-300",
    descColor: "text-rose-700 dark:text-rose-400",
  },
  warning: {
    bg: "bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800",
    iconBg: "bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400",
    titleColor: "text-amber-800 dark:text-amber-300",
    descColor: "text-amber-700 dark:text-amber-400",
  },
  info: {
    bg: "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800",
    iconBg: "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400",
    titleColor: "text-emerald-800 dark:text-emerald-300",
    descColor: "text-emerald-700 dark:text-emerald-400",
  },
};

interface FinancialAlertsProps {
  latestSnapshot: FinancialSnapshot | null;
  previousSnapshot: FinancialSnapshot | null;
}

export function FinancialAlerts({ latestSnapshot, previousSnapshot }: FinancialAlertsProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const alerts = generateAlerts(latestSnapshot, previousSnapshot).filter(
    (a) => !dismissed.has(a.id)
  );

  if (alerts.length === 0) return null;

  // Only show non-info alerts in the panel (info = "All Clear" is less urgent)
  const visibleAlerts = alerts.filter((a) => a.type !== "info");
  const infoAlert = alerts.find((a) => a.type === "info");

  if (visibleAlerts.length === 0 && !infoAlert) return null;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-500" />
            Alerts
            {visibleAlerts.length > 0 && (
              <span className="ml-1 inline-flex items-center justify-center size-5 rounded-full bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 text-xs font-bold">
                {visibleAlerts.length}
              </span>
            )}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        <AnimatePresence>
          {visibleAlerts.map((alert, i) => {
            const style = alertStyles[alert.type];
            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`flex items-start gap-3 p-3 rounded-lg border ${style.bg}`}
              >
                <div className={`flex items-center justify-center size-7 rounded-md shrink-0 ${style.iconBg}`}>
                  {alert.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-semibold ${style.titleColor}`}>
                    {alert.title}
                  </p>
                  <p className={`text-xs mt-0.5 ${style.descColor}`}>
                    {alert.description}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-6 shrink-0 opacity-60 hover:opacity-100"
                  onClick={() => setDismissed((prev) => new Set(prev).add(alert.id))}
                >
                  <X className="size-3" />
                </Button>
              </motion.div>
            );
          })}
          {infoAlert && visibleAlerts.length === 0 && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex items-start gap-3 p-3 rounded-lg border ${alertStyles.info.bg}`}
            >
              <div className={`flex items-center justify-center size-7 rounded-md shrink-0 ${alertStyles.info.iconBg}`}>
                {infoAlert.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold ${alertStyles.info.titleColor}`}>
                  {infoAlert.title}
                </p>
                <p className={`text-xs mt-0.5 ${alertStyles.info.descColor}`}>
                  {infoAlert.description}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
