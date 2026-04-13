"use client";

import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  RefreshCw,
  Sparkles,
  Send,
  AlertTriangle,
  TrendingUp,
  Database,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { FinancialSnapshot, WeeklyBrief, Integration } from "./hooks";

interface ActivityEvent {
  id: string;
  type: "sync" | "brief_generated" | "brief_sent" | "alert" | "milestone" | "seed";
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
  iconBg: string;
}

function generateActivityEvents(
  snapshots: FinancialSnapshot[],
  briefs: WeeklyBrief[],
  integrations: Integration[]
): ActivityEvent[] {
  const events: ActivityEvent[] = [];

  // Latest sync event
  const latestSnap = snapshots[0];
  if (latestSnap) {
    events.push({
      id: "latest-sync",
      type: "sync",
      title: "Data Synced",
      description: `Financial data synced for week of ${format(parseISO(latestSnap.date), "MMM d")}. MRR: $${(latestSnap.mrr / 1000).toFixed(1)}K`,
      timestamp: latestSnap.date,
      icon: <RefreshCw className="size-3.5" />,
      iconBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
    });
  }

  // Integration events
  integrations.forEach((integration) => {
    if (integration.status === "active") {
      events.push({
        id: `integration-${integration.id}`,
        type: "sync",
        title: `${integration.provider.charAt(0).toUpperCase() + integration.provider.slice(1)} Connected`,
        description: integration.lastSyncedAt
          ? `Last synced ${format(parseISO(integration.lastSyncedAt), "MMM d, h:mm a")}`
          : "Connected and ready to sync",
        timestamp: integration.lastSyncedAt || new Date().toISOString(),
        icon: <Database className="size-3.5" />,
        iconBg: "bg-teal-100 text-teal-700 dark:bg-teal-900/50 dark:text-teal-300",
      });
    }
  });

  // Brief events
  briefs.forEach((brief) => {
    const briefDate = brief.snapshot?.date || brief.createdAt;
    events.push({
      id: `brief-${brief.id}`,
      type: brief.status === "sent" ? "brief_sent" : "brief_generated",
      title: brief.status === "sent" ? "Brief Sent" : "Brief Generated",
      description: `AI financial brief for week of ${format(parseISO(briefDate), "MMM d")}`,
      timestamp: brief.sentAt || brief.createdAt,
      icon: brief.status === "sent" ? <Send className="size-3.5" /> : <Sparkles className="size-3.5" />,
      iconBg: brief.status === "sent"
        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
        : "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    });
  });

  // MRR milestone
  if (latestSnap && latestSnap.mrr >= 60000) {
    events.push({
      id: "mrr-milestone",
      type: "milestone",
      title: "MRR Milestone",
      description: `Crossed $60K MRR — revenue growth on track!`,
      timestamp: latestSnap.date,
      icon: <TrendingUp className="size-3.5" />,
      iconBg: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300",
    });
  }

  // Runway warning if applicable
  if (latestSnap && latestSnap.runwayMonths < 7) {
    events.push({
      id: "runway-alert",
      type: "alert",
      title: "Runway Watch",
      description: `Runway at ${latestSnap.runwayMonths.toFixed(1)} months — monitor cash flow closely`,
      timestamp: latestSnap.date,
      icon: <AlertTriangle className="size-3.5" />,
      iconBg: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    });
  }

  // Sort by timestamp descending
  events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return events.slice(0, 8); // Limit to 8 events
}

interface ActivityTimelineProps {
  snapshots: FinancialSnapshot[];
  briefs: WeeklyBrief[];
  integrations: Integration[];
}

export function ActivityTimeline({ snapshots, briefs, integrations }: ActivityTimelineProps) {
  const sortedSnapshots = [...snapshots].sort((a, b) => b.date.localeCompare(a.date));
  const events = generateActivityEvents(sortedSnapshots, briefs, integrations);

  if (events.length === 0) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Clock className="size-4 text-muted-foreground" />
          Activity Timeline
        </CardTitle>
        <CardDescription>Recent events and milestones</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-0 max-h-80 overflow-y-auto custom-scrollbar">
          {events.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.25 }}
              className="flex items-start gap-3 py-2.5 relative"
            >
              {/* Timeline line */}
              {i < events.length - 1 && (
                <div className="absolute left-[15px] top-9 bottom-0 w-px bg-border" />
              )}
              {/* Icon */}
              <div className={`flex items-center justify-center size-[30px] rounded-full shrink-0 ${event.iconBg} z-10`}>
                {event.icon}
              </div>
              {/* Content */}
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium truncate">{event.title}</p>
                  <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                    {format(parseISO(event.timestamp), "MMM d")}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {event.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
