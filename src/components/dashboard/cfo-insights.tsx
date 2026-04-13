"use client";

import { motion } from "framer-motion";
import {
  Lightbulb,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Target,
  Zap,
  Shield,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { FinancialSnapshot } from "./hooks";

interface CfoInsightsProps {
  latestSnapshot: FinancialSnapshot | null;
  previousSnapshot: FinancialSnapshot | null;
  mrrTrend: number | null;
}

interface Insight {
  id: string;
  type: "opportunity" | "warning" | "action" | "positive";
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  metric?: string;
  metricLabel?: string;
  icon: React.ReactNode;
}

function generateInsights(
  latest: FinancialSnapshot,
  previous: FinancialSnapshot | null,
  mrrTrend: number | null
): Insight[] {
  const insights: Insight[] = [];

  // Runway insights
  if (latest.runwayMonths < 3) {
    insights.push({
      id: "runway-critical",
      type: "warning",
      priority: "high",
      title: "Runway is critically low",
      description: `With only ${latest.runwayMonths.toFixed(1)} months of runway remaining, immediate action is needed. Consider reducing burn or accelerating revenue collection.`,
      metric: `${latest.runwayMonths.toFixed(1)} mo`,
      metricLabel: "Runway",
      icon: <AlertTriangle className="size-4" />,
    });
  } else if (latest.runwayMonths < 6) {
    insights.push({
      id: "runway-caution",
      type: "warning",
      priority: "medium",
      title: "Runway approaching caution zone",
      description: `At ${latest.runwayMonths.toFixed(1)} months runway, you have limited buffer. Start planning capital raise or cost optimization now.`,
      metric: `${latest.runwayMonths.toFixed(1)} mo`,
      metricLabel: "Runway",
      icon: <Shield className="size-4" />,
    });
  } else {
    insights.push({
      id: "runway-healthy",
      type: "positive",
      priority: "low",
      title: "Runway is in healthy range",
      description: `With ${latest.runwayMonths.toFixed(1)} months of runway, you have breathing room to focus on growth initiatives.`,
      metric: `${latest.runwayMonths.toFixed(1)} mo`,
      metricLabel: "Runway",
      icon: <CheckCircle2 className="size-4" />,
    });
  }

  // MRR growth insights
  if (mrrTrend && mrrTrend > 5) {
    insights.push({
      id: "mrr-strong-growth",
      type: "opportunity",
      priority: "high",
      title: "Strong MRR growth momentum",
      description: `MRR grew ${mrrTrend.toFixed(1)}% week-over-week. This is above average — consider increasing growth investment to capitalize on momentum.`,
      metric: `+${mrrTrend.toFixed(1)}%`,
      metricLabel: "MRR Growth",
      icon: <TrendingUp className="size-4" />,
    });
  } else if (mrrTrend && mrrTrend < 0) {
    insights.push({
      id: "mrr-decline",
      type: "warning",
      priority: "high",
      title: "MRR is declining",
      description: `MRR dropped ${Math.abs(mrrTrend).toFixed(1)}% this week. Investigate churn causes and consider retention campaigns.`,
      metric: `${mrrTrend.toFixed(1)}%`,
      metricLabel: "MRR Growth",
      icon: <TrendingDown className="size-4" />,
    });
  } else if (mrrTrend && mrrTrend > 0) {
    insights.push({
      id: "mrr-steady",
      type: "positive",
      priority: "low",
      title: "MRR growing steadily",
      description: `MRR increased ${mrrTrend.toFixed(1)}% this week. Consistent growth is the foundation of sustainable scaling.`,
      metric: `+${mrrTrend.toFixed(1)}%`,
      metricLabel: "MRR Growth",
      icon: <BarChart3 className="size-4" />,
    });
  }

  // Churn insights
  const churnRate = latest.activeSubscriptions > 0
    ? (latest.churnedSubscriptions / latest.activeSubscriptions) * 100
    : 0;
  if (churnRate > 3) {
    insights.push({
      id: "churn-high",
      type: "warning",
      priority: "high",
      title: "Churn rate is elevated",
      description: `Churn rate is ${churnRate.toFixed(1)}%, above the 3% danger threshold. Focus on customer success and identify at-risk accounts immediately.`,
      metric: `${churnRate.toFixed(1)}%`,
      metricLabel: "Churn Rate",
      icon: <AlertTriangle className="size-4" />,
    });
  } else if (churnRate > 2) {
    insights.push({
      id: "churn-watch",
      type: "action",
      priority: "medium",
      title: "Monitor churn closely",
      description: `Churn rate at ${churnRate.toFixed(1)}% is acceptable but worth monitoring. Set up early warning systems for at-risk subscriptions.`,
      metric: `${churnRate.toFixed(1)}%`,
      metricLabel: "Churn Rate",
      icon: <Target className="size-4" />,
    });
  }

  // Trial conversion opportunity
  if (latest.newTrials > 0) {
    const trialRatio = latest.newTrials / latest.activeSubscriptions;
    if (trialRatio > 0.05) {
      insights.push({
        id: "trial-opportunity",
        type: "opportunity",
        priority: "medium",
        title: "Strong trial pipeline",
        description: `${latest.newTrials} new trials this week (${(trialRatio * 100).toFixed(1)}% of active base). Ensure onboarding flows are optimized for conversion.`,
        metric: `${latest.newTrials}`,
        metricLabel: "New Trials",
        icon: <Zap className="size-4" />,
      });
    }
  }

  // Burn rate comparison
  if (previous) {
    const burnChange = ((latest.burnRateCalculated - previous.burnRateCalculated) / previous.burnRateCalculated) * 100;
    if (burnChange > 10) {
      insights.push({
        id: "burn-spike",
        type: "warning",
        priority: "high",
        title: "Burn rate spiked this week",
        description: `Burn rate increased ${burnChange.toFixed(1)}% compared to last week. Review expenses for one-time charges vs recurring increases.`,
        metric: `+${burnChange.toFixed(1)}%`,
        metricLabel: "Burn Change",
        icon: <TrendingDown className="size-4" />,
      });
    } else if (burnChange < -5) {
      insights.push({
        id: "burn-improvement",
        type: "positive",
        priority: "low",
        title: "Burn rate decreased",
        description: `Burn rate dropped ${Math.abs(burnChange).toFixed(1)}% from last week. Cost optimization is working — keep it up.`,
        metric: `${burnChange.toFixed(1)}%`,
        metricLabel: "Burn Change",
        icon: <CheckCircle2 className="size-4" />,
      });
    }
  }

  // Cash efficiency insight
  const monthsOfCash = latest.burnRateCalculated > 0 ? latest.cashBalance / latest.burnRateCalculated : 0;
  if (monthsOfCash > 0 && monthsOfCash < 9 && latest.mrr > latest.burnRateCalculated * 0.3) {
    insights.push({
      id: "cash-efficiency",
      type: "action",
      priority: "medium",
      title: "Improve cash collection efficiency",
      description: `Revenue covers only ${((latest.mrr / latest.burnRateCalculated) * 100).toFixed(0)}% of monthly burn. Focus on collecting receivables faster and extending payables where possible.`,
      metric: `${((latest.mrr / latest.burnRateCalculated) * 100).toFixed(0)}%`,
      metricLabel: "Rev/Burn",
      icon: <ArrowRight className="size-4" />,
    });
  }

  return insights;
}

function getTypeConfig(type: Insight["type"]) {
  switch (type) {
    case "opportunity":
      return {
        bg: "bg-emerald-50 dark:bg-emerald-950/20",
        border: "border-emerald-200 dark:border-emerald-800",
        iconBg: "bg-emerald-100 dark:bg-emerald-900/50",
        iconColor: "text-emerald-600 dark:text-emerald-400",
        badgeBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
      };
    case "warning":
      return {
        bg: "bg-rose-50 dark:bg-rose-950/10",
        border: "border-rose-200 dark:border-rose-800",
        iconBg: "bg-rose-100 dark:bg-rose-900/50",
        iconColor: "text-rose-600 dark:text-rose-400",
        badgeBg: "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300",
      };
    case "action":
      return {
        bg: "bg-amber-50 dark:bg-amber-950/10",
        border: "border-amber-200 dark:border-amber-800",
        iconBg: "bg-amber-100 dark:bg-amber-900/50",
        iconColor: "text-amber-600 dark:text-amber-400",
        badgeBg: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
      };
    case "positive":
      return {
        bg: "bg-teal-50 dark:bg-teal-950/10",
        border: "border-teal-200 dark:border-teal-800",
        iconBg: "bg-teal-100 dark:bg-teal-900/50",
        iconColor: "text-teal-600 dark:text-teal-400",
        badgeBg: "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300",
      };
  }
}

function getPriorityLabel(priority: Insight["priority"]) {
  switch (priority) {
    case "high":
      return "High Priority";
    case "medium":
      return "Medium";
    case "low":
      return "Low";
  }
}

export function CfoInsights({ latestSnapshot, previousSnapshot, mrrTrend }: CfoInsightsProps) {
  if (!latestSnapshot) return null;

  const insights = generateInsights(latestSnapshot, previousSnapshot, mrrTrend);
  const highPriority = insights.filter((i) => i.priority === "high");
  const otherInsights = insights.filter((i) => i.priority !== "high");

  return (
    <Card className="overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-400/20 rounded-lg blur-md" />
              <div className="relative flex items-center justify-center size-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 shadow-md">
                <Lightbulb className="size-4 text-white" />
              </div>
            </div>
            <div>
              <CardTitle className="text-base">CFO Insights</CardTitle>
              <CardDescription>
                {insights.length} actionable insight{insights.length !== 1 ? "s" : ""} from your financial data
              </CardDescription>
            </div>
          </div>
          {highPriority.length > 0 && (
            <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 border-0 gap-1">
              <AlertTriangle className="size-3" />
              {highPriority.length} urgent
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* High priority insights first */}
        {highPriority.map((insight, index) => {
          const config = getTypeConfig(insight.type);
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className={`rounded-lg border p-3 ${config.bg} ${config.border}`}
            >
              <div className="flex items-start gap-3">
                <div className={`flex items-center justify-center size-7 rounded-md ${config.iconBg} ${config.iconColor} shrink-0 mt-0.5`}>
                  {insight.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-foreground">{insight.title}</span>
                    <Badge variant="outline" className={`text-[10px] px-1.5 py-0 ${config.badgeBg} border-0`}>
                      {getPriorityLabel(insight.priority)}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{insight.description}</p>
                </div>
                {insight.metric && (
                  <div className="text-right shrink-0">
                    <div className={`text-sm font-bold ${config.iconColor}`}>{insight.metric}</div>
                    <div className="text-[10px] text-muted-foreground">{insight.metricLabel}</div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}

        {/* Other insights */}
        {otherInsights.map((insight, index) => {
          const config = getTypeConfig(insight.type);
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: (highPriority.length + index) * 0.1, duration: 0.3 }}
              className={`rounded-lg border p-3 ${config.bg} ${config.border}`}
            >
              <div className="flex items-start gap-3">
                <div className={`flex items-center justify-center size-6 rounded-md ${config.iconBg} ${config.iconColor} shrink-0 mt-0.5`}>
                  {insight.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-medium text-foreground">{insight.title}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{insight.description}</p>
                </div>
                {insight.metric && (
                  <div className="text-right shrink-0">
                    <div className={`text-sm font-semibold ${config.iconColor}`}>{insight.metric}</div>
                    <div className="text-[10px] text-muted-foreground">{insight.metricLabel}</div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}

        {insights.length === 0 && (
          <div className="text-center py-6 text-muted-foreground">
            <CheckCircle2 className="size-8 mx-auto mb-2 opacity-40" />
            <p className="text-sm">No insights available — connect more data sources</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
