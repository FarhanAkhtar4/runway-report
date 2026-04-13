"use client";

import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { formatDistanceToNow, parseISO } from "date-fns";
import {
  Bell,
  Check,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Sparkles,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { FinancialSnapshot, WeeklyBrief } from "./hooks";

// ── Notification Types ──────────────────────────────────────────────
type NotificationType = "alert" | "warning" | "success" | "info";

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
}

// ── Color map by type ───────────────────────────────────────────────
const typeStyles: Record<
  NotificationType,
  { icon: React.ReactNode; dotColor: string; iconBg: string }
> = {
  alert: {
    icon: <AlertTriangle className="size-3.5" />,
    dotColor: "bg-rose-500",
    iconBg:
      "bg-rose-100 text-rose-600 dark:bg-rose-900/50 dark:text-rose-300",
  },
  warning: {
    icon: <TrendingDown className="size-3.5" />,
    dotColor: "bg-amber-500",
    iconBg:
      "bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-300",
  },
  success: {
    icon: <TrendingUp className="size-3.5" />,
    dotColor: "bg-emerald-500",
    iconBg:
      "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300",
  },
  info: {
    icon: <Info className="size-3.5" />,
    dotColor: "bg-sky-500",
    iconBg:
      "bg-sky-100 text-sky-600 dark:bg-sky-900/50 dark:text-sky-300",
  },
};

// ── Generate notifications from financial data ──────────────────────
function generateNotifications(
  latestSnapshot?: FinancialSnapshot | null,
  previousSnapshot?: FinancialSnapshot | null,
  briefs?: WeeklyBrief[]
): Notification[] {
  const notifications: Notification[] = [];
  const now = new Date().toISOString();

  if (!latestSnapshot) return notifications;

  // Runway warnings
  if (latestSnapshot.runwayMonths < 3) {
    notifications.push({
      id: "runway-critical",
      type: "alert",
      title: "Runway Critical",
      description: `Only ${latestSnapshot.runwayMonths.toFixed(
        1
      )} months of runway remaining. Immediate action required.`,
      timestamp: latestSnapshot.date,
      read: false,
    });
  } else if (latestSnapshot.runwayMonths < 6) {
    notifications.push({
      id: "runway-caution",
      type: "warning",
      title: "Runway Caution",
      description: `${latestSnapshot.runwayMonths.toFixed(
        1
      )} months of runway — monitor cash closely.`,
      timestamp: latestSnapshot.date,
      read: false,
    });
  }

  // MRR milestones
  if (latestSnapshot.mrr >= 60000) {
    notifications.push({
      id: "mrr-60k",
      type: "success",
      title: "MRR Milestone",
      description: `Crossed $60K MRR — revenue growth on track!`,
      timestamp: latestSnapshot.date,
      read: false,
    });
  } else if (latestSnapshot.mrr >= 50000) {
    notifications.push({
      id: "mrr-50k",
      type: "success",
      title: "MRR Milestone",
      description: `Crossed $50K MRR — steady growth continues.`,
      timestamp: latestSnapshot.date,
      read: false,
    });
  }

  // Churn spikes
  if (latestSnapshot.activeSubscriptions > 0) {
    const churnRate =
      (latestSnapshot.churnedSubscriptions / latestSnapshot.activeSubscriptions) *
      100;
    if (churnRate > 4) {
      notifications.push({
        id: "churn-spike",
        type: "alert",
        title: "Churn Spike Detected",
        description: `${churnRate.toFixed(
          1
        )}% churn rate this week. Investigate immediately.`,
        timestamp: latestSnapshot.date,
        read: false,
      });
    } else if (churnRate > 2.5) {
      notifications.push({
        id: "churn-elevated",
        type: "warning",
        title: "Elevated Churn",
        description: `${churnRate.toFixed(
          1
        )}% churn rate. Watch for cancellation patterns.`,
        timestamp: latestSnapshot.date,
        read: false,
      });
    }
  }

  // Sync completion
  notifications.push({
    id: "sync-complete",
    type: "info",
    title: "Weekly Sync Complete",
    description: `Financial data synced for week ending ${formatDate(latestSnapshot.date)}.`,
    timestamp: latestSnapshot.date,
    read: true,
  });

  // Brief generation
  if (briefs && briefs.length > 0) {
    const latestBrief = briefs[0];
    notifications.push({
      id: "brief-generated",
      type: "info",
      title: "AI Brief Generated",
      description: `Weekly CFO brief for ${formatDate(
        latestBrief.snapshot?.date || latestBrief.createdAt
      )} is ready.`,
      timestamp: latestBrief.createdAt,
      read: latestBrief.status === "sent",
    });
  }

  // MRR change from previous
  if (previousSnapshot) {
    const mrrChange =
      ((latestSnapshot.mrr - previousSnapshot.mrr) / previousSnapshot.mrr) *
      100;
    if (mrrChange > 5) {
      notifications.push({
        id: "mrr-growth",
        type: "success",
        title: "Strong MRR Growth",
        description: `MRR grew ${mrrChange.toFixed(
          1
        )}% week-over-week. Keep up the momentum!`,
        timestamp: latestSnapshot.date,
        read: false,
      });
    } else if (mrrChange < -2) {
      notifications.push({
        id: "mrr-decline",
        type: "warning",
        title: "MRR Decline",
        description: `MRR dropped ${Math.abs(mrrChange).toFixed(
          1
        )}% this week. Revenue contraction detected.`,
        timestamp: latestSnapshot.date,
        read: false,
      });
    }
  }

  // Sort by timestamp descending, unread first
  notifications.sort((a, b) => {
    if (a.read !== b.read) return a.read ? 1 : -1;
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return notifications;
}

function formatDate(dateStr: string): string {
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: false });
  } catch {
    return dateStr;
  }
}

// ── Relative timestamp helper ───────────────────────────────────────
function relativeTime(dateStr: string): string {
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true });
  } catch {
    return dateStr;
  }
}

// ── Props ───────────────────────────────────────────────────────────
interface NotificationCenterProps {
  latestSnapshot?: FinancialSnapshot | null;
  previousSnapshot?: FinancialSnapshot | null;
  briefs?: WeeklyBrief[];
}

// ── Component ───────────────────────────────────────────────────────
export function NotificationCenter({
  latestSnapshot,
  previousSnapshot,
  briefs,
}: NotificationCenterProps) {
  const [open, setOpen] = useState(false);

  // Generate the base notification list
  const baseNotifications = useMemo(
    () => generateNotifications(latestSnapshot, previousSnapshot, briefs),
    [latestSnapshot, previousSnapshot, briefs]
  );

  // Track read/unread with useState
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const notifications = useMemo(
    () =>
      baseNotifications.map((n) => ({
        ...n,
        read: n.read || readIds.has(n.id),
      })),
    [baseNotifications, readIds]
  );

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  const markOneRead = (id: string) => {
    setReadIds((prev) => new Set(prev).add(id));
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative size-9 hover:bg-accent">
          <Bell className="size-4" />
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-0.5 -right-0.5 flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none shadow-sm"
            >
              {unreadCount > 9 ? "9+" : unreadCount}
            </motion.span>
          )}
          <span className="sr-only">
            Notifications{unreadCount > 0 ? `, ${unreadCount} unread` : ""}
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        align="end"
        className="w-80 p-0 rounded-xl shadow-lg border"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold">Notifications</h4>
            {unreadCount > 0 && (
              <Badge
                variant="secondary"
                className="h-5 px-1.5 text-[10px] bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border-0"
              >
                {unreadCount} new
              </Badge>
            )}
          </div>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={markAllRead}
              className="h-7 text-xs gap-1 text-muted-foreground hover:text-foreground"
            >
              <Check className="size-3" />
              Mark all read
            </Button>
          )}
        </div>

        {/* Notification List */}
        <ScrollArea className="max-h-96">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="flex items-center justify-center size-10 rounded-full bg-muted mb-3">
                <Bell className="size-4 text-muted-foreground" />
              </div>
              <p className="text-sm font-medium text-muted-foreground">
                No notifications
              </p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                You&apos;re all caught up
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              <div className="divide-y">
                {notifications.map((notification, i) => {
                  const style = typeStyles[notification.type];
                  return (
                    <motion.div
                      key={notification.id}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ delay: i * 0.04, duration: 0.2 }}
                      onClick={() => markOneRead(notification.id)}
                      className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-accent/50 ${
                        !notification.read ? "bg-accent/20" : ""
                      }`}
                    >
                      {/* Icon */}
                      <div
                        className={`flex items-center justify-center size-7 rounded-full shrink-0 ${style.iconBg}`}
                      >
                        {style.icon}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p
                            className={`text-sm font-medium truncate ${
                              !notification.read
                                ? "text-foreground"
                                : "text-muted-foreground"
                            }`}
                          >
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <span
                              className={`size-2 rounded-full shrink-0 ${style.dotColor}`}
                            />
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {notification.description}
                        </p>
                        <p className="text-[10px] text-muted-foreground/60 mt-1">
                          {relativeTime(notification.timestamp)}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </AnimatePresence>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
