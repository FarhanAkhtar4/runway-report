"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Database,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { format, parseISO } from "date-fns";
import type { FinancialSnapshot, Integration } from "./hooks";

interface DataHealthProps {
  snapshots: FinancialSnapshot[];
  integrations: Integration[];
  latestSnapshot: FinancialSnapshot | null;
}

interface HealthCheck {
  label: string;
  status: "healthy" | "warning" | "critical";
  detail: string;
  score: number; // 0-100
  icon: React.ReactNode;
}

export function DataHealth({ snapshots, integrations, latestSnapshot }: DataHealthProps) {
  const checks = useMemo(() => {
    const results: HealthCheck[] = [];

    // 1. Data freshness check
    if (latestSnapshot) {
      const daysSinceUpdate = Math.floor(
        (Date.now() - new Date(latestSnapshot.date).getTime()) / (1000 * 60 * 60 * 24)
      );
      if (daysSinceUpdate <= 7) {
        results.push({
          label: "Data Freshness",
          status: "healthy",
          detail: `Last update ${daysSinceUpdate} day${daysSinceUpdate !== 1 ? "s" : ""} ago`,
          score: 100 - daysSinceUpdate * 5,
          icon: <Clock className="size-3.5" />,
        });
      } else if (daysSinceUpdate <= 14) {
        results.push({
          label: "Data Freshness",
          status: "warning",
          detail: `Last update ${daysSinceUpdate} days ago — consider syncing`,
          score: 50,
          icon: <Clock className="size-3.5" />,
        });
      } else {
        results.push({
          label: "Data Freshness",
          status: "critical",
          detail: `Data is ${daysSinceUpdate} days old — sync required`,
          score: 10,
          icon: <Clock className="size-3.5" />,
        });
      }
    } else {
      results.push({
        label: "Data Freshness",
        status: "critical",
        detail: "No data available",
        score: 0,
        icon: <Clock className="size-3.5" />,
      });
    }

    // 2. Data completeness check
    const totalSnapshots = snapshots.length;
    if (totalSnapshots >= 8) {
      results.push({
        label: "Data Completeness",
        status: "healthy",
        detail: `${totalSnapshots} weeks of data available`,
        score: Math.min(100, totalSnapshots * 10),
        icon: <Database className="size-3.5" />,
      });
    } else if (totalSnapshots >= 4) {
      results.push({
        label: "Data Completeness",
        status: "warning",
        detail: `Only ${totalSnapshots} weeks — more data improves insights`,
        score: 50,
        icon: <Database className="size-3.5" />,
      });
    } else {
      results.push({
        label: "Data Completeness",
        status: "critical",
        detail: `${totalSnapshots} weeks — insufficient for trend analysis`,
        score: 20,
        icon: <Database className="size-3.5" />,
      });
    }

    // 3. Integration health check
    const activeIntegrations = integrations.filter((i) => i.status === "active").length;
    const totalProviders = 3; // stripe, plaid, mercury
    const integrationRatio = activeIntegrations / totalProviders;
    if (integrationRatio >= 0.66) {
      results.push({
        label: "Integrations",
        status: "healthy",
        detail: `${activeIntegrations}/${totalProviders} providers connected`,
        score: Math.round(integrationRatio * 100),
        icon: <RefreshCw className="size-3.5" />,
      });
    } else if (integrationRatio > 0) {
      results.push({
        label: "Integrations",
        status: "warning",
        detail: `Only ${activeIntegrations}/${totalProviders} connected — connect more for better data`,
        score: Math.round(integrationRatio * 60),
        icon: <RefreshCw className="size-3.5" />,
      });
    } else {
      results.push({
        label: "Integrations",
        status: "critical",
        detail: "No integrations connected",
        score: 0,
        icon: <RefreshCw className="size-3.5" />,
      });
    }

    // 4. Data consistency check (check for gaps in weekly data)
    if (snapshots.length >= 2) {
      const sorted = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
      let gapCount = 0;
      for (let i = 1; i < sorted.length; i++) {
        const prevDate = new Date(sorted[i - 1].date);
        const currDate = new Date(sorted[i].date);
        const weekDiff = Math.round(
          (currDate.getTime() - prevDate.getTime()) / (7 * 24 * 60 * 60 * 1000)
        );
        if (weekDiff > 1) gapCount += weekDiff - 1;
      }
      if (gapCount === 0) {
        results.push({
          label: "Data Consistency",
          status: "healthy",
          detail: "No gaps in weekly data",
          score: 100,
          icon: <Activity className="size-3.5" />,
        });
      } else if (gapCount <= 2) {
        results.push({
          label: "Data Consistency",
          status: "warning",
          detail: `${gapCount} gap${gapCount > 1 ? "s" : ""} in weekly data`,
          score: 60,
          icon: <Activity className="size-3.5" />,
        });
      } else {
        results.push({
          label: "Data Consistency",
          status: "critical",
          detail: `${gapCount} gaps in data — insights may be inaccurate`,
          score: 25,
          icon: <Activity className="size-3.5" />,
        });
      }
    } else {
      results.push({
        label: "Data Consistency",
        status: "warning",
        detail: "Insufficient data to check consistency",
        score: 40,
        icon: <Activity className="size-3.5" />,
      });
    }

    return results;
  }, [snapshots, integrations, latestSnapshot]);

  const overallScore = checks.length > 0
    ? Math.round(checks.reduce((sum, c) => sum + c.score, 0) / checks.length)
    : 0;

  const overallStatus = overallScore >= 75 ? "healthy" : overallScore >= 45 ? "warning" : "critical";

  const getStatusColor = (status: HealthCheck["status"]) => {
    switch (status) {
      case "healthy": return "text-emerald-600 dark:text-emerald-400";
      case "warning": return "text-amber-600 dark:text-amber-400";
      case "critical": return "text-rose-600 dark:text-rose-400";
    }
  };

  const getStatusBg = (status: HealthCheck["status"]) => {
    switch (status) {
      case "healthy": return "bg-emerald-100 dark:bg-emerald-900/40";
      case "warning": return "bg-amber-100 dark:bg-amber-900/40";
      case "critical": return "bg-rose-100 dark:bg-rose-900/40";
    }
  };

  const getProgressColor = (score: number) => {
    if (score >= 75) return "bg-emerald-500";
    if (score >= 45) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-9 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-md">
              <Activity className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base">Data Health</CardTitle>
              <CardDescription>Quality and freshness of your financial data</CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`text-2xl font-bold ${getStatusColor(overallStatus)}`}>
              {overallScore}
            </div>
            <div className="text-xs text-muted-foreground">/100</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Overall progress bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">Overall Health</span>
            <Badge className={`${overallStatus === "healthy" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300" : overallStatus === "warning" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300" : "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300"} border-0 gap-1`}>
              {overallStatus === "healthy" ? <CheckCircle2 className="size-3" /> : <AlertTriangle className="size-3" />}
              {overallStatus.charAt(0).toUpperCase() + overallStatus.slice(1)}
            </Badge>
          </div>
          <div className="h-2 rounded-full bg-muted overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${overallScore}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className={`h-full rounded-full ${getProgressColor(overallScore)}`}
            />
          </div>
        </div>

        {/* Individual checks */}
        <div className="space-y-2 pt-1">
          {checks.map((check, index) => (
            <motion.div
              key={check.label}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.2 }}
              className="flex items-center gap-3 rounded-lg border p-2.5"
            >
              <div className={`flex items-center justify-center size-6 rounded ${getStatusBg(check.status)} ${getStatusColor(check.status)}`}>
                {check.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium">{check.label}</span>
                  <span className={`text-xs font-semibold ${getStatusColor(check.status)}`}>
                    {check.score}%
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground truncate">{check.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
