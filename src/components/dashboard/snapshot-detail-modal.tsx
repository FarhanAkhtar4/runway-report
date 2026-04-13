"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  DollarSign,
  Users,
  UserPlus,
  UserMinus,
  Wallet,
  Flame,
  Clock,
  ChevronDown,
  ChevronUp,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
} from "@/components/ui/collapsible";
import type { FinancialSnapshot } from "./hooks";

interface SnapshotDetailModalProps {
  snapshot: FinancialSnapshot | null;
  previousSnapshot?: FinancialSnapshot | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCurrencyDetailed(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function getRunwayColor(months: number): string {
  if (months > 6) return "text-emerald-600 dark:text-emerald-400";
  if (months >= 3) return "text-amber-600 dark:text-amber-400";
  return "text-rose-600 dark:text-rose-400";
}

function getRunwayBg(months: number): string {
  if (months > 6) return "bg-emerald-500";
  if (months >= 3) return "bg-amber-500";
  return "bg-rose-500";
}

function getRunwayLabel(months: number): string {
  if (months > 6) return "Healthy";
  if (months >= 3) return "Caution";
  return "Critical";
}

function getRunwayBadgeClasses(months: number): string {
  if (months > 6) return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border-0";
  if (months >= 3) return "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 border-0";
  return "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 border-0";
}

interface DeltaDisplayProps {
  current: number;
  previous: number;
  invert?: boolean;
  isCurrency?: boolean;
  isPercent?: boolean;
}

function DeltaDisplay({ current, previous, invert = false, isCurrency = false, isPercent = false }: DeltaDisplayProps) {
  const delta = current - previous;
  if (delta === 0) {
    return (
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <Minus className="size-3" />
        No change
      </span>
    );
  }

  const isPositive = invert ? delta < 0 : delta > 0;
  const colorClass = isPositive
    ? "text-emerald-600 dark:text-emerald-400"
    : "text-rose-600 dark:text-rose-400";
  const Icon = delta > 0 ? ArrowUpRight : ArrowDownRight;

  let formattedDelta: string;
  if (isCurrency) {
    formattedDelta = formatCurrency(Math.abs(delta));
  } else if (isPercent) {
    formattedDelta = `${Math.abs(delta).toFixed(1)}%`;
  } else {
    formattedDelta = Math.abs(delta).toLocaleString();
  }

  return (
    <span className={`flex items-center gap-1 text-xs font-medium ${colorClass}`}>
      <Icon className="size-3" />
      {formattedDelta}
    </span>
  );
}

const metricCards = [
  {
    key: "mrr" as const,
    label: "MRR",
    icon: DollarSign,
    iconBg: "bg-emerald-100 dark:bg-emerald-900/40",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    format: (v: number) => formatCurrency(v),
    isCurrency: true,
  },
  {
    key: "activeSubscriptions" as const,
    label: "Active Subscriptions",
    icon: Users,
    iconBg: "bg-sky-100 dark:bg-sky-900/40",
    iconColor: "text-sky-600 dark:text-sky-400",
    format: (v: number) => v.toLocaleString(),
  },
  {
    key: "newTrials" as const,
    label: "New Trials",
    icon: UserPlus,
    iconBg: "bg-violet-100 dark:bg-violet-900/40",
    iconColor: "text-violet-600 dark:text-violet-400",
    format: (v: number) => `+${v}`,
  },
  {
    key: "churnedSubscriptions" as const,
    label: "Churned",
    icon: UserMinus,
    iconBg: "bg-rose-100 dark:bg-rose-900/40",
    iconColor: "text-rose-600 dark:text-rose-400",
    format: (v: number) => `-${v}`,
    invert: true,
  },
  {
    key: "cashBalance" as const,
    label: "Cash Balance",
    icon: Wallet,
    iconBg: "bg-amber-100 dark:bg-amber-900/40",
    iconColor: "text-amber-600 dark:text-amber-400",
    format: (v: number) => formatCurrency(v),
    isCurrency: true,
  },
  {
    key: "burnRateCalculated" as const,
    label: "Burn Rate",
    icon: Flame,
    iconBg: "bg-orange-100 dark:bg-orange-900/40",
    iconColor: "text-orange-600 dark:text-orange-400",
    format: (v: number) => formatCurrency(v),
    isCurrency: true,
    invert: true,
  },
];

export function SnapshotDetailModal({
  snapshot,
  previousSnapshot,
  open,
  onOpenChange,
}: SnapshotDetailModalProps) {
  const [rawDataOpen, setRawDataOpen] = useState(false);

  if (!snapshot) return null;

  const runwayPercent = Math.min((snapshot.runwayMonths / 12) * 100, 100);

  let parsedRawData: Record<string, unknown> | null = null;
  try {
    parsedRawData = JSON.parse(snapshot.rawData);
  } catch {
    parsedRawData = null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto custom-scrollbar">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <DialogTitle className="text-lg">
              Snapshot — {format(parseISO(snapshot.date), "MMMM d, yyyy")}
            </DialogTitle>
            <Badge className={getRunwayBadgeClasses(snapshot.runwayMonths)}>
              {getRunwayLabel(snapshot.runwayMonths)}
            </Badge>
          </div>
          <DialogDescription>
            Detailed financial snapshot for the week ending{" "}
            {format(parseISO(snapshot.date), "MMMM d, yyyy")}
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          <motion.div
            key={snapshot.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {metricCards.map((metric, idx) => {
                const Icon = metric.icon;
                const value = snapshot[metric.key];
                return (
                  <motion.div
                    key={metric.key}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: idx * 0.05 }}
                    className="rounded-lg border bg-card p-4 space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <div className={`rounded-md p-1.5 ${metric.iconBg}`}>
                        <Icon className={`size-3.5 ${metric.iconColor}`} />
                      </div>
                      <span className="text-xs text-muted-foreground font-medium">
                        {metric.label}
                      </span>
                    </div>
                    <div className="text-lg font-semibold tracking-tight">
                      {metric.format(value)}
                    </div>
                    {previousSnapshot && (
                      <DeltaDisplay
                        current={value}
                        previous={previousSnapshot[metric.key]}
                        invert={metric.invert}
                        isCurrency={metric.isCurrency}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Runway Section */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: 0.3 }}
              className="rounded-lg border bg-card p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="rounded-md p-1.5 bg-emerald-100 dark:bg-emerald-900/40">
                    <Clock className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-sm font-medium">Runway</span>
                </div>
                <span className={`text-2xl font-bold ${getRunwayColor(snapshot.runwayMonths)}`}>
                  {snapshot.runwayMonths.toFixed(1)} months
                </span>
              </div>
              <div className="relative h-3 w-full rounded-full bg-muted overflow-hidden">
                <motion.div
                  className={`absolute inset-y-0 left-0 rounded-full ${getRunwayBg(snapshot.runwayMonths)}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${runwayPercent}%` }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.4 }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>0mo</span>
                <span className={getRunwayColor(snapshot.runwayMonths)}>
                  {getRunwayLabel(snapshot.runwayMonths)}
                </span>
                <span>12mo</span>
              </div>
              {previousSnapshot && (
                <DeltaDisplay
                  current={snapshot.runwayMonths}
                  previous={previousSnapshot.runwayMonths}
                  isPercent
                />
              )}
            </motion.div>

            {/* Week-over-Week Changes */}
            {previousSnapshot && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: 0.4 }}
                className="rounded-lg border bg-card p-4 space-y-3"
              >
                <h4 className="text-sm font-semibold flex items-center gap-2">
                  <ArrowUpRight className="size-4 text-emerald-500" />
                  Week-over-Week Changes
                </h4>
                <p className="text-xs text-muted-foreground">
                  Comparing to previous snapshot ({format(parseISO(previousSnapshot.date), "MMM d, yyyy")})
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {metricCards.map((metric) => {
                    const current = snapshot[metric.key];
                    const previous = previousSnapshot[metric.key];
                    const delta = current - previous;
                    const pctDelta = previous !== 0 ? ((delta / Math.abs(previous)) * 100) : 0;
                    const isPositive = metric.invert ? delta < 0 : delta > 0;
                    const isNeutral = delta === 0;

                    if (isNeutral) return null;

                    return (
                      <div
                        key={metric.key}
                        className="flex items-center justify-between rounded-md border px-3 py-2"
                      >
                        <span className="text-xs text-muted-foreground">{metric.label}</span>
                        <div className="flex flex-col items-end">
                          <span
                            className={`text-xs font-semibold ${
                              isPositive
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-rose-600 dark:text-rose-400"
                            }`}
                          >
                            {metric.invert ? "" : delta > 0 ? "+" : ""}
                            {metric.isCurrency
                              ? formatCurrency(delta)
                              : delta.toLocaleString()}
                          </span>
                          <span
                            className={`text-[10px] ${
                              isPositive
                                ? "text-emerald-500/70 dark:text-emerald-400/70"
                                : "text-rose-500/70 dark:text-rose-400/70"
                            }`}
                          >
                            {pctDelta >= 0 ? "+" : ""}
                            {pctDelta.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* Raw Data Section (Collapsible) */}
            <Collapsible open={rawDataOpen} onOpenChange={setRawDataOpen}>
              <CollapsibleTrigger className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors w-full">
                {rawDataOpen ? (
                  <ChevronUp className="size-4" />
                ) : (
                  <ChevronDown className="size-4" />
                )}
                Raw Data
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="mt-2 rounded-lg border bg-muted/50 p-4 max-h-64 overflow-y-auto custom-scrollbar">
                  <pre className="text-xs font-mono whitespace-pre-wrap break-all text-muted-foreground">
                    {parsedRawData
                      ? JSON.stringify(parsedRawData, null, 2)
                      : snapshot.rawData}
                  </pre>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </motion.div>
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
