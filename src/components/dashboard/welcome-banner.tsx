"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, X, TrendingUp, Shield, Calendar } from "lucide-react";
import type { FinancialSnapshot } from "./hooks";

interface WelcomeBannerProps {
  orgName: string;
  latestSnapshot: FinancialSnapshot | null;
  mrrTrend: number | null;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getFormattedDate(): string {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function getDismissKey(): string {
  const now = new Date();
  return `runway-report-welcome-dismissed-${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
}

function readDismissedFromStorage(): boolean {
  if (typeof window === "undefined") return true; // SSR: default to dismissed
  try {
    return localStorage.getItem(getDismissKey()) === "true";
  } catch {
    return false;
  }
}

export function WelcomeBanner({
  orgName,
  latestSnapshot,
  mrrTrend,
}: WelcomeBannerProps) {
  const [dismissed, setDismissed] = useState(readDismissedFromStorage);

  const greeting = getGreeting();
  const formattedDate = getFormattedDate();

  const subtitle = useMemo(() => {
    if (mrrTrend && mrrTrend > 0) {
      return "Your revenue is trending up — here's your weekly overview";
    }
    if (mrrTrend && mrrTrend < 0) {
      return "Let's review what's happening with your metrics";
    }
    return "Here's your financial overview for this week";
  }, [mrrTrend]);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(getDismissKey(), "true");
    } catch {
      // ignore
    }
  };

  if (dismissed) return null;

  const mrr = latestSnapshot?.mrr ?? 0;
  const runway = latestSnapshot?.runwayMonths ?? 0;
  const healthStatus =
    runway > 6 ? "Healthy" : runway > 3 ? "Caution" : "Critical";
  const healthColor =
    runway > 6
      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
      : runway > 3
      ? "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
      : "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300";

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ opacity: 0, y: -12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="relative overflow-hidden rounded-xl border border-emerald-200/60 dark:border-emerald-800/40"
        >
          {/* Gradient background */}
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-50 via-teal-50/40 to-emerald-50/20 dark:from-emerald-950/30 dark:via-teal-950/15 dark:to-emerald-950/5" />

          {/* Decorative gradient orbs */}
          <div className="absolute -top-8 -right-8 size-32 rounded-full bg-emerald-200/30 dark:bg-emerald-800/10 blur-2xl pointer-events-none" />
          <div className="absolute -bottom-6 -left-6 size-24 rounded-full bg-teal-200/25 dark:bg-teal-800/10 blur-2xl pointer-events-none" />

          {/* Content */}
          <div className="relative p-4 sm:p-5">
            {/* Close button */}
            <button
              onClick={handleDismiss}
              className="absolute top-3 right-3 flex items-center justify-center size-6 rounded-full bg-white/60 dark:bg-white/10 hover:bg-white/80 dark:hover:bg-white/20 transition-colors text-muted-foreground hover:text-foreground"
              aria-label="Dismiss banner"
            >
              <X className="size-3.5" />
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              {/* Left: Greeting */}
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-bold text-emerald-900 dark:text-emerald-100 tracking-tight">
                  {greeting}, {orgName}
                </h2>
                <p className="text-sm text-emerald-700/80 dark:text-emerald-300/70 mt-0.5">
                  {subtitle}
                </p>

                {/* Date */}
                <div className="flex items-center gap-1.5 mt-2 text-xs text-emerald-600/60 dark:text-emerald-400/50">
                  <Calendar className="size-3" />
                  <span>{formattedDate}</span>
                </div>
              </div>

              {/* Right: Quick Stats pills */}
              <div className="flex flex-wrap items-center gap-2">
                {latestSnapshot && (
                  <>
                    {/* MRR pill */}
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 dark:bg-white/10 border border-emerald-200/50 dark:border-emerald-700/30 backdrop-blur-sm">
                      <TrendingUp className="size-3 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                        {mrr >= 1000
                          ? `$${(mrr / 1000).toFixed(1)}K`
                          : `$${mrr.toFixed(0)}`}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        MRR
                      </span>
                    </div>

                    {/* Runway pill */}
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 dark:bg-white/10 border border-emerald-200/50 dark:border-emerald-700/30 backdrop-blur-sm">
                      <Clock className="size-3 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-200">
                        {runway.toFixed(1)}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        mo runway
                      </span>
                    </div>

                    {/* Health pill */}
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border backdrop-blur-sm ${healthColor}`}
                    >
                      <Shield className="size-3" />
                      <span className="text-xs font-semibold">{healthStatus}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Bottom gradient border accent */}
          <div className="absolute bottom-0 inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent dark:via-emerald-600" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
