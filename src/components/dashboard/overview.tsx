"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDashboard, useBriefs, useIntegrations } from "./hooks";
import { KpiCards, KpiCardsSkeleton } from "./kpi-cards";
import { MrrTrendChart, SubscriptionActivityChart, RunwayForecastChart, ChartSkeleton } from "./charts";
import { CashFlowChart } from "./cash-flow-chart";
import { MrrBreakdown } from "./mrr-breakdown";
import { HealthScoreGauge, calculateHealthScore } from "./health-score";
import { FinancialAlerts } from "./financial-alerts";
import { WeeklyComparison } from "./weekly-comparison";
import { ActivityTimeline } from "./activity-timeline";

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export function Overview() {
  const { data, isLoading, error } = useDashboard();
  const { data: briefsData } = useBriefs();
  const { data: integrationsData } = useIntegrations();

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="size-12 rounded-full bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mb-4">
          <span className="text-rose-600 dark:text-rose-400 text-xl">!</span>
        </div>
        <h3 className="text-lg font-semibold mb-2">Failed to load dashboard</h3>
        <p className="text-muted-foreground text-sm max-w-md">
          {error.message || "Something went wrong. Please try again."}
        </p>
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="space-y-6">
        <KpiCardsSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartSkeleton />
          <ChartSkeleton />
        </div>
        <ChartSkeleton />
      </div>
    );
  }

  const { latestSnapshot, previousSnapshot, mrrTrend, subscriptionTrend, recentSnapshots, latestBrief } = data;

  if (!latestSnapshot) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="size-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-4">
          <Sparkles className="size-5 text-emerald-600 dark:text-emerald-400" />
        </div>
        <h3 className="text-lg font-semibold mb-2">No financial data yet</h3>
        <p className="text-muted-foreground text-sm max-w-md">
          Seed demo data to see your dashboard come alive with metrics, charts, and AI insights.
        </p>
      </div>
    );
  }

  // Calculate health score
  const healthScore = calculateHealthScore({
    runwayMonths: latestSnapshot.runwayMonths,
    mrrTrend,
    churnedSubscriptions: latestSnapshot.churnedSubscriptions,
    activeSubscriptions: latestSnapshot.activeSubscriptions,
    cashBalance: latestSnapshot.cashBalance,
    burnRate: latestSnapshot.burnRateCalculated,
  });

  const briefPreview = latestBrief?.aiGeneratedSummary
    ? latestBrief.aiGeneratedSummary.length > 200
      ? latestBrief.aiGeneratedSummary.slice(0, 200) + "..."
      : latestBrief.aiGeneratedSummary
    : null;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page Header */}
      <motion.div variants={itemVariants} className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Financial overview for {data.organization.name}
          </p>
        </div>
        <div className="hidden sm:block">
          <HealthScoreGauge score={healthScore} />
        </div>
      </motion.div>

      {/* Alerts */}
      <motion.div variants={itemVariants}>
        <FinancialAlerts latestSnapshot={latestSnapshot} previousSnapshot={previousSnapshot} />
      </motion.div>

      {/* KPI Cards */}
      <motion.div variants={itemVariants}>
        <KpiCards
          latestSnapshot={latestSnapshot}
          previousSnapshot={previousSnapshot}
          mrrTrend={mrrTrend}
          subscriptionTrend={subscriptionTrend}
          recentSnapshots={recentSnapshots}
        />
      </motion.div>

      {/* Weekly Comparison */}
      <motion.div variants={itemVariants}>
        <WeeklyComparison latestSnapshot={latestSnapshot} previousSnapshot={previousSnapshot} />
      </motion.div>

      {/* MRR Trend + MRR Breakdown Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <MrrTrendChart snapshots={recentSnapshots} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <MrrBreakdown snapshot={latestSnapshot} />
        </motion.div>
      </div>

      {/* Subscription + Cash Flow Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVariants}>
          <SubscriptionActivityChart snapshots={recentSnapshots} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <CashFlowChart snapshots={recentSnapshots} />
        </motion.div>
      </div>

      {/* Runway Forecast + Activity Timeline Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <RunwayForecastChart snapshots={recentSnapshots} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <ActivityTimeline
            snapshots={recentSnapshots}
            briefs={briefsData || []}
            integrations={integrationsData || []}
          />
        </motion.div>
      </div>

      {/* Latest AI Brief */}
      <motion.div variants={itemVariants}>
        <Card className="border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/50 via-background to-teal-50/30 dark:from-emerald-950/20 dark:via-background dark:to-teal-950/10 overflow-hidden relative">
          {/* Decorative accent */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-emerald-100/40 dark:from-emerald-900/20 to-transparent rounded-bl-full pointer-events-none" />
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex items-center justify-center size-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50">
                  <Sparkles className="size-4 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <CardTitle className="text-base">Latest AI Brief</CardTitle>
                  <CardDescription>
                    {latestBrief
                      ? `Week of ${latestBrief.snapshot?.date || latestBrief.createdAt}`
                      : "No briefs generated yet"}
                  </CardDescription>
                </div>
              </div>
              {latestBrief && (
                <Badge
                  variant={latestBrief.status === "sent" ? "default" : "secondary"}
                  className={
                    latestBrief.status === "sent"
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border-0"
                      : ""
                  }
                >
                  {latestBrief.status === "sent" ? "Sent" : "Draft"}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {briefPreview ? (
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {briefPreview}
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                No AI briefs have been generated yet. Generate one from the Briefs tab.
              </p>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}
