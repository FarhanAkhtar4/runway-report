"use client";

import { motion } from "framer-motion";

interface HealthScoreGaugeProps {
  score: number; // 0-100
  label?: string;
}

function getScoreGrade(score: number): { grade: string; color: string; bg: string; description: string } {
  if (score >= 80) return { grade: "A", color: "text-emerald-600 dark:text-emerald-400", bg: "stroke-emerald-500", description: "Excellent" };
  if (score >= 65) return { grade: "B", color: "text-teal-600 dark:text-teal-400", bg: "stroke-teal-500", description: "Good" };
  if (score >= 50) return { grade: "C", color: "text-amber-600 dark:text-amber-400", bg: "stroke-amber-500", description: "Fair" };
  if (score >= 35) return { grade: "D", color: "text-orange-600 dark:text-orange-400", bg: "stroke-orange-500", description: "At Risk" };
  return { grade: "F", color: "text-rose-600 dark:text-rose-400", bg: "stroke-rose-500", description: "Critical" };
}

export function HealthScoreGauge({ score, label = "Financial Health" }: HealthScoreGaugeProps) {
  const clampedScore = Math.max(0, Math.min(100, score));
  const { grade, color, bg, description } = getScoreGrade(clampedScore);

  // SVG arc parameters
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center"
    >
      <div className="relative size-36">
        <svg className="size-full -rotate-90" viewBox="0 0 120 120">
          {/* Background circle */}
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="10"
            className="stroke-muted"
          />
          {/* Progress arc */}
          <motion.circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            className={bg}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className={`text-3xl font-bold ${color}`}
          >
            {grade}
          </motion.span>
          <span className="text-xs text-muted-foreground">{clampedScore}/100</span>
        </div>
      </div>
      <div className="mt-2 text-center">
        <p className="text-sm font-medium">{label}</p>
        <p className={`text-xs font-medium ${color}`}>{description}</p>
      </div>
    </motion.div>
  );
}

/**
 * Calculate a financial health score based on key metrics.
 * This is deterministic math — no AI.
 * 
 * Scoring:
 * - Runway months: 0-40 points (8+ months = max, <3 = 0)
 * - MRR Growth: 0-25 points (>5% weekly = max, negative = 0)
 * - Churn ratio: 0-20 points (<2% = max, >5% = 0)
 * - Cash runway coverage: 0-15 points (>12 months expenses = max)
 */
export function calculateHealthScore(metrics: {
  runwayMonths: number;
  mrrTrend: number | null;
  churnedSubscriptions: number;
  activeSubscriptions: number;
  cashBalance: number;
  burnRate: number;
}): number {
  // Runway score (0-40)
  let runwayScore = 0;
  if (metrics.runwayMonths >= 12) runwayScore = 40;
  else if (metrics.runwayMonths >= 8) runwayScore = 35;
  else if (metrics.runwayMonths >= 6) runwayScore = 28;
  else if (metrics.runwayMonths >= 4) runwayScore = 18;
  else if (metrics.runwayMonths >= 3) runwayScore = 10;
  else if (metrics.runwayMonths >= 1) runwayScore = 4;
  else runwayScore = 0;

  // MRR Growth score (0-25)
  let mrrScore = 0;
  if (metrics.mrrTrend !== null) {
    if (metrics.mrrTrend >= 5) mrrScore = 25;
    else if (metrics.mrrTrend >= 3) mrrScore = 20;
    else if (metrics.mrrTrend >= 1) mrrScore = 15;
    else if (metrics.mrrTrend >= 0) mrrScore = 8;
    else mrrScore = 0;
  } else {
    mrrScore = 12; // neutral if no data
  }

  // Churn score (0-20)
  let churnScore = 0;
  if (metrics.activeSubscriptions > 0) {
    const churnRate = (metrics.churnedSubscriptions / metrics.activeSubscriptions) * 100;
    if (churnRate <= 1) churnScore = 20;
    else if (churnRate <= 2) churnScore = 16;
    else if (churnRate <= 3) churnScore = 12;
    else if (churnRate <= 5) churnScore = 6;
    else churnScore = 0;
  } else {
    churnScore = 10;
  }

  // Cash coverage score (0-15)
  let cashScore = 0;
  if (metrics.burnRate > 0) {
    const monthsCovered = metrics.cashBalance / metrics.burnRate;
    if (monthsCovered >= 12) cashScore = 15;
    else if (monthsCovered >= 8) cashScore = 12;
    else if (monthsCovered >= 6) cashScore = 9;
    else if (monthsCovered >= 3) cashScore = 5;
    else cashScore = 0;
  } else {
    cashScore = 15; // no burn = excellent
  }

  return Math.min(100, runwayScore + mrrScore + churnScore + cashScore);
}
