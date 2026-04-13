"use client";

import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  Trophy,
  CheckCircle2,
  Sparkles,
  Star,
  Clock,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import type { FinancialSnapshot } from "./hooks";

interface MrrMilestoneProps {
  latestSnapshot: FinancialSnapshot;
  mrrTrend: number | null;
}

const MILESTONES = [25000, 50000, 75000, 100000, 150000, 200000, 500000, 1000000];

function formatMrr(value: number): string {
  if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

// Simple confetti-like particle component
function ConfettiParticles() {
  const particles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 0.5,
    duration: 1.5 + Math.random(),
    size: 3 + Math.random() * 4,
    color: [
      "bg-emerald-400",
      "bg-teal-400",
      "bg-amber-400",
      "bg-yellow-300",
      "bg-emerald-300",
    ][i % 5],
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className={`absolute rounded-full ${p.color}`}
          style={{
            width: p.size,
            height: p.size,
            left: `${p.x}%`,
            bottom: "50%",
          }}
          initial={{ opacity: 1, y: 0, scale: 0 }}
          animate={{
            opacity: [0, 1, 0],
            y: [0, -(40 + Math.random() * 60)],
            x: [(Math.random() - 0.5) * 80],
            scale: [0, 1, 0.5],
          }}
          transition={{
            delay: p.delay,
            duration: p.duration,
            ease: "easeOut",
            repeat: Infinity,
            repeatDelay: 2,
          }}
        />
      ))}
    </div>
  );
}

export function MrrMilestone({
  latestSnapshot,
  mrrTrend,
}: MrrMilestoneProps) {
  const currentMrr = latestSnapshot.mrr;

  const {
    nextMilestone,
    prevMilestone,
    achievedMilestones,
    progressToNext,
    percentToNext,
    estimatedWeeks,
    justAchievedMilestone,
  } = useMemo(() => {
    // Find achieved milestones
    const achieved = MILESTONES.filter((m) => currentMrr >= m);

    // Find the next milestone
    const next = MILESTONES.find((m) => currentMrr < m) ?? MILESTONES[MILESTONES.length - 1];

    // Previous milestone (or 0)
    const prev = achieved.length > 0 ? achieved[achieved.length - 1] : 0;

    // Progress to next milestone
    const range = next - prev;
    const progress = range > 0 ? (currentMrr - prev) / range : 1;
    const percent = Math.min(100, progress * 100);

    // Estimate weeks to next milestone based on growth rate
    let weeks = null as number | null;
    if (mrrTrend && mrrTrend > 0) {
      // weekly growth rate in dollars
      const weeklyGrowthDollars = currentMrr * (mrrTrend / 100);
      if (weeklyGrowthDollars > 0) {
        const remaining = next - currentMrr;
        weeks = Math.ceil(remaining / weeklyGrowthDollars);
      }
    }

    // Check if a milestone was recently achieved (MRR within 5% above a milestone suggests recent achievement)
    const recentThreshold = 1.05;
    const justAchieved =
      achieved.length > 0 &&
      currentMrr <= achieved[achieved.length - 1] * recentThreshold &&
      currentMrr >= achieved[achieved.length - 1];

    return {
      nextMilestone: next,
      prevMilestone: prev,
      achievedMilestones: achieved,
      progressToNext: progress,
      percentToNext: percent,
      estimatedWeeks: weeks,
      justAchievedMilestone: justAchieved,
    };
  }, [currentMrr, mrrTrend]);

  // Find the index range of milestones visible in the timeline
  // Show from the milestone before the first visible to the next one
  const visibleMilestones = MILESTONES.filter(
    (m) => m <= nextMilestone || m === nextMilestone
  );
  // Limit to last 5 achieved + next for space
  const timelineStart = Math.max(0, visibleMilestones.length - 6);
  const timelineMilestones = visibleMilestones.slice(timelineStart);

  return (
    <Card className="overflow-hidden relative">
      {/* Confetti if recently achieved a milestone */}
      {justAchievedMilestone && <ConfettiParticles />}

      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 bg-amber-400/20 rounded-lg blur-md" />
            <div className="relative flex items-center justify-center size-9 rounded-lg bg-gradient-to-br from-amber-500 to-yellow-600 shadow-md">
              <Trophy className="size-4 text-white" />
            </div>
          </div>
          <div>
            <CardTitle className="text-base">MRR Milestones</CardTitle>
            <CardDescription>Track your revenue growth journey</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Current MRR */}
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-muted-foreground font-medium">
              Current MRR
            </p>
            <p className="text-2xl font-bold tracking-tight text-foreground">
              {formatMrr(currentMrr)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Next milestone</p>
            <div className="flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-amber-500 animate-pulse" />
              <p className="text-lg font-bold text-amber-600 dark:text-amber-400">
                {formatMrr(nextMilestone)}
              </p>
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">
              {percentToNext.toFixed(0)}% to next milestone
            </span>
            {estimatedWeeks != null && (
              <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-medium">
                <Clock className="size-3" />
                ~{estimatedWeeks} week{estimatedWeeks !== 1 ? "s" : ""} away
              </span>
            )}
          </div>

          <div className="relative h-3 rounded-full overflow-hidden bg-muted">
            {/* Progress fill */}
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentToNext}%` }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500"
            />

            {/* Milestone markers */}
            {timelineMilestones.map((m) => {
              const position =
                nextMilestone > prevMilestone
                  ? ((m - prevMilestone) / (nextMilestone - prevMilestone)) *
                    100
                  : 0;
              const isAchieved = m <= currentMrr;
              const isNext = m === nextMilestone;

              return (
                <div
                  key={m}
                  className="absolute top-1/2 -translate-y-1/2"
                  style={{ left: `${Math.min(100, Math.max(0, position))}%` }}
                >
                  <div
                    className={`w-0.5 h-4 -translate-x-1/2 ${
                      isNext
                        ? "bg-amber-400 dark:bg-amber-500"
                        : isAchieved
                        ? "bg-emerald-400 dark:bg-emerald-500"
                        : "bg-muted-foreground/30"
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Past milestones timeline (horizontal) */}
        {achievedMilestones.length > 0 && (
          <div className="space-y-2">
            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
              Achieved Milestones
            </p>
            <div className="flex items-center gap-1 flex-wrap">
              {achievedMilestones.map((m, i) => (
                <motion.div
                  key={m}
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 + 0.3, duration: 0.25 }}
                  className="flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800"
                >
                  <CheckCircle2 className="size-3 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                    {formatMrr(m)}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Next milestone sparkle card */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.3 }}
          className="rounded-lg border border-amber-200 dark:border-amber-800/50 bg-gradient-to-r from-amber-50/80 to-yellow-50/50 dark:from-amber-950/20 dark:to-yellow-950/10 p-3 flex items-center gap-3"
        >
          <div className="relative flex items-center justify-center size-8 rounded-full bg-amber-100 dark:bg-amber-900/40">
            <Star className="size-4 text-amber-600 dark:text-amber-400" />
            <motion.div
              className="absolute inset-0 rounded-full bg-amber-400/20"
              animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-amber-800 dark:text-amber-200">
              {formatMrr(nextMilestone)} milestone ahead
            </p>
            <p className="text-[10px] text-amber-600/70 dark:text-amber-400/60">
              {formatMrr(nextMilestone - currentMrr)} remaining ·{" "}
              {percentToNext.toFixed(0)}% complete
            </p>
          </div>
          {mrrTrend && mrrTrend > 0 && estimatedWeeks != null && (
            <div className="text-right shrink-0">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                ~{estimatedWeeks}w
              </p>
              <p className="text-[10px] text-amber-600/60 dark:text-amber-400/50">
                estimated
              </p>
            </div>
          )}
        </motion.div>
      </CardContent>
    </Card>
  );
}
