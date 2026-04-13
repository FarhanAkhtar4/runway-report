"use client";

import { motion } from "framer-motion";
import { Sparkles, TrendingUp, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useDashboard, useBriefs, useIntegrations, useSnapshots } from "./hooks";
import { KpiCards, KpiCardsSkeleton } from "./kpi-cards";
import { MrrTrendChart, SubscriptionActivityChart, RunwayForecastChart, ChartSkeleton } from "./charts";
import { CashFlowChart } from "./cash-flow-chart";
import { CashBalanceChart } from "./cash-balance-chart";
import { MrrBreakdown } from "./mrr-breakdown";
import { HealthScoreGauge, calculateHealthScore } from "./health-score";
import { FinancialAlerts } from "./financial-alerts";
import { WeeklyComparison } from "./weekly-comparison";
import { ActivityTimeline } from "./activity-timeline";
import { UnitEconomics } from "./unit-economics";
import { RevenueProjection } from "./revenue-projection";
import { CfoInsights } from "./cfo-insights";
import { GoalTracker } from "./goal-tracker";
import { ReportSummary } from "./report-summary";
import { PeriodComparison } from "./period-comparison";
import { DataHealth } from "./data-health";
import { WelcomeBanner } from "./welcome-banner";
import { FinancialBenchmarks } from "./financial-benchmarks";
import { MrrMilestone } from "./mrr-milestone";
import { format, parseISO } from "date-fns";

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
  const { data: snapshotsData } = useSnapshots();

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

  // Strip markdown for clean preview text
  const stripMarkdown = (text: string) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, "$1") // bold
      .replace(/\*(.*?)\*/g, "$1") // italic
      .replace(/^[-•]\s+/gm, "• ") // list items
      .replace(/^\d+\.\s+/gm, "") // numbered lists
      .replace(/\n{2,}/g, "\n\n") // multiple newlines
      .trim();
  };

  const briefPreview = latestBrief?.aiGeneratedSummary
    ? stripMarkdown(
        latestBrief.aiGeneratedSummary.length > 250
          ? latestBrief.aiGeneratedSummary.slice(0, 250) + "..."
          : latestBrief.aiGeneratedSummary
      )
    : null;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Welcome Banner */}
      <WelcomeBanner
        orgName={data.organization.name}
        latestSnapshot={latestSnapshot}
        mrrTrend={mrrTrend}
      />

      {/* Page Header with Status Banner */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-muted-foreground text-sm mt-1">
              Financial overview for {data.organization.name}
            </p>
          </div>
          <div className="hidden sm:block">
            <HealthScoreGauge score={healthScore} />
          </div>
        </div>

        {/* Quick Status Banner */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-emerald-50 via-teal-50/50 to-transparent dark:from-emerald-950/30 dark:via-teal-950/20 dark:to-transparent border border-emerald-100/50 dark:border-emerald-900/30">
          <div className="flex items-center justify-center size-8 rounded-lg bg-emerald-100 dark:bg-emerald-900/50 shrink-0">
            <TrendingUp className="size-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
              {mrrTrend && mrrTrend > 0
                ? `MRR is up ${mrrTrend.toFixed(1)}% this week`
                : "Financial data synced and up to date"}
            </p>
            <p className="text-xs text-emerald-600/70 dark:text-emerald-400/60">
              {latestSnapshot
                ? `Last updated: ${format(parseISO(latestSnapshot.date), "MMMM d, yyyy")}`
                : "Awaiting first sync"}
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="size-3" />
            <span>Week {latestSnapshot ? format(parseISO(latestSnapshot.date), "w") : "-"}</span>
          </div>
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

      {/* CFO Insights + Weekly Comparison Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVariants}>
          <CfoInsights
            latestSnapshot={latestSnapshot}
            previousSnapshot={previousSnapshot}
            mrrTrend={mrrTrend}
          />
        </motion.div>
        <motion.div variants={itemVariants}>
          <WeeklyComparison latestSnapshot={latestSnapshot} previousSnapshot={previousSnapshot} />
        </motion.div>
      </div>

      {/* Financial Benchmarks */}
      <motion.div variants={itemVariants}>
        <FinancialBenchmarks
          latestSnapshot={latestSnapshot}
          previousSnapshot={previousSnapshot}
          mrrTrend={mrrTrend}
        />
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

      {/* MRR Milestone Tracker */}
      <motion.div variants={itemVariants}>
        <MrrMilestone latestSnapshot={latestSnapshot} mrrTrend={mrrTrend} />
      </motion.div>

      {/* Subscription + Cash Flow Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVariants}>
          <SubscriptionActivityChart snapshots={recentSnapshots} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <CashFlowChart snapshots={recentSnapshots} />
        </motion.div>
      </div>

      {/* Cash Balance Trend */}
      <motion.div variants={itemVariants}>
        <CashBalanceChart snapshots={recentSnapshots} />
      </motion.div>

      {/* Unit Economics + Goal Tracker Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVariants}>
          <UnitEconomics latestSnapshot={latestSnapshot} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <GoalTracker latestSnapshot={latestSnapshot} />
        </motion.div>
      </div>

      {/* Revenue Projection Calculator */}
      <motion.div variants={itemVariants}>
        <RevenueProjection latestSnapshot={latestSnapshot} />
      </motion.div>

      {/* Period Comparison + Report Summary Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div variants={itemVariants}>
          <PeriodComparison snapshots={snapshotsData || []} />
        </motion.div>
        <motion.div variants={itemVariants}>
          <ReportSummary
            latestSnapshot={latestSnapshot}
            previousSnapshot={previousSnapshot}
            latestBrief={latestBrief}
            orgName={data.organization.name}
            mrrTrend={mrrTrend}
          />
        </motion.div>
      </div>

      {/* Data Health + Activity Timeline Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div variants={itemVariants}>
          <DataHealth
            snapshots={recentSnapshots}
            integrations={integrationsData || []}
            latestSnapshot={latestSnapshot}
          />
        </motion.div>
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <RunwayForecastChart snapshots={recentSnapshots} />
        </motion.div>
      </div>

      {/* Latest AI Brief */}
      <motion.div variants={itemVariants}>
        <Card className="border-emerald-200 dark:border-emerald-800 bg-gradient-to-br from-emerald-50/50 via-background to-teal-50/30 dark:from-emerald-950/20 dark:via-background dark:to-teal-950/10 overflow-hidden relative backdrop-blur-sm">
          {/* Decorative accents */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-emerald-100/40 dark:from-emerald-900/20 to-transparent rounded-bl-full pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-teal-100/30 dark:from-teal-900/10 to-transparent rounded-tr-full pointer-events-none" />
          <CardHeader className="relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-400/20 rounded-lg blur-md" />
                  <div className="relative flex items-center justify-center size-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 shadow-lg shadow-emerald-200/40 dark:shadow-emerald-900/20">
                    <Sparkles className="size-4 text-white" />
                  </div>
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
          <CardContent className="relative">
            {briefPreview ? (
              <div className="pl-4 border-l-2 border-emerald-300 dark:border-emerald-700">
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {briefPreview}
                </p>
              </div>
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
