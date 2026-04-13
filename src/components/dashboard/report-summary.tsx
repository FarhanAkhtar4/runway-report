"use client";

import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  FileText,
  Download,
  Share2,
  Check,
  Copy,
  Printer,
  BarChart3,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { FinancialSnapshot, WeeklyBrief } from "./hooks";
import { toast } from "sonner";

interface ReportSummaryProps {
  latestSnapshot: FinancialSnapshot | null;
  previousSnapshot: FinancialSnapshot | null;
  latestBrief: WeeklyBrief | null;
  orgName: string;
  mrrTrend: number | null;
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function ReportSummary({
  latestSnapshot,
  previousSnapshot,
  latestBrief,
  orgName,
  mrrTrend,
}: ReportSummaryProps) {
  const [copied, setCopied] = useState(false);

  const generateReportText = useCallback(() => {
    if (!latestSnapshot) return "";
    const churnRate = latestSnapshot.activeSubscriptions > 0
      ? (latestSnapshot.churnedSubscriptions / latestSnapshot.activeSubscriptions) * 100
      : 0;
    const lines: string[] = [
      `RUNWAY REPORT — Weekly Financial Summary`,
      `${orgName}`,
      `Week ending: ${latestSnapshot.date}`,
      `Generated: ${format(new Date(), "MMMM d, yyyy")}`,
      ``,
      `═══════════════════════════════════════`,
      `KEY METRICS`,
      `═══════════════════════════════════════`,
      ``,
      `Monthly Recurring Revenue:  ${formatCurrency(latestSnapshot.mrr)}${mrrTrend ? ` (${mrrTrend > 0 ? "+" : ""}${mrrTrend.toFixed(1)}% WoW)` : ""}`,
      `Active Subscriptions:       ${latestSnapshot.activeSubscriptions.toLocaleString()}`,
      `New Trials:                 ${latestSnapshot.newTrials}`,
      `Churned Subscriptions:      ${latestSnapshot.churnedSubscriptions} (${churnRate.toFixed(1)}%)`,
      `Cash Balance:               ${formatCurrency(latestSnapshot.cashBalance)}`,
      `Monthly Burn Rate:          ${formatCurrency(latestSnapshot.burnRateCalculated)}`,
      `Runway:                     ${latestSnapshot.runwayMonths.toFixed(1)} months`,
    ];

    if (previousSnapshot) {
      const mrrDelta = latestSnapshot.mrr - previousSnapshot.mrr;
      const subDelta = latestSnapshot.activeSubscriptions - previousSnapshot.activeSubscriptions;
      lines.push(
        ``,
        `═══════════════════════════════════════`,
        `WEEK-OVER-WEEK CHANGES`,
        `═══════════════════════════════════════`,
        ``,
        `MRR Change:         ${mrrDelta >= 0 ? "+" : ""}${formatCurrency(mrrDelta)}`,
        `Subscriptions:      ${subDelta >= 0 ? "+" : ""}${subDelta}`,
        `Cash Change:        ${formatCurrency(latestSnapshot.cashBalance - previousSnapshot.cashBalance)}`,
      );
    }

    if (latestBrief?.aiGeneratedSummary) {
      lines.push(
        ``,
        `═══════════════════════════════════════`,
        `AI CFO BRIEF`,
        `═══════════════════════════════════════`,
        ``,
        latestBrief.aiGeneratedSummary,
      );
    }

    lines.push(
      ``,
      `───────────────────────────────────────`,
      `Report powered by Runway Report AI`,
      `Your Fractional CFO Agent`,
    );

    return lines.join("\n");
  }, [latestSnapshot, previousSnapshot, latestBrief, orgName, mrrTrend]);

  if (!latestSnapshot) return null;

  const churnRate = latestSnapshot.activeSubscriptions > 0
    ? (latestSnapshot.churnedSubscriptions / latestSnapshot.activeSubscriptions) * 100
    : 0;

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(generateReportText());
      setCopied(true);
      toast.success("Report copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy report");
    }
  };

  const handleDownloadReport = () => {
    const text = generateReportText();
    const blob = new Blob([text], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `runway-report-${latestSnapshot.date}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Report downloaded");
  };

  const handlePrintReport = () => {
    const text = generateReportText();
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Runway Report — ${orgName}</title>
            <style>
              body { font-family: 'SF Mono', 'Fira Code', 'Consolas', monospace; padding: 40px; line-height: 1.6; font-size: 13px; white-space: pre; }
            </style>
          </head>
          <body>${text.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const runwayStatus = latestSnapshot.runwayMonths > 6 ? "Healthy" : latestSnapshot.runwayMonths >= 3 ? "Caution" : "Critical";
  const runwayColor = latestSnapshot.runwayMonths > 6
    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
    : latestSnapshot.runwayMonths >= 3
    ? "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300"
    : "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300";

  return (
    <Card className="overflow-hidden relative">
      {/* Decorative header bar */}
      <div className="h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-500" />

      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-9 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
              <BarChart3 className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base">Weekly Report</CardTitle>
              <CardDescription>
                Week of {format(parseISO(latestSnapshot.date), "MMMM d, yyyy")}
              </CardDescription>
            </div>
          </div>
          <Badge className={`${runwayColor} border-0`}>
            {runwayStatus}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Key metrics grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/20 p-3">
            <p className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">MRR</p>
            <p className="text-lg font-bold text-foreground mt-0.5">{formatCurrency(latestSnapshot.mrr)}</p>
            {mrrTrend !== null && (
              <p className={`text-xs mt-0.5 ${mrrTrend > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                {mrrTrend > 0 ? "↑" : "↓"} {Math.abs(mrrTrend).toFixed(1)}% WoW
              </p>
            )}
          </div>
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/20 p-3">
            <p className="text-[10px] font-medium text-amber-600 dark:text-amber-400 uppercase tracking-wider">Runway</p>
            <p className="text-lg font-bold text-foreground mt-0.5">{latestSnapshot.runwayMonths.toFixed(1)} mo</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {formatCurrency(latestSnapshot.cashBalance)} cash
            </p>
          </div>
          <div className="rounded-lg bg-teal-50 dark:bg-teal-950/20 p-3">
            <p className="text-[10px] font-medium text-teal-600 dark:text-teal-400 uppercase tracking-wider">Subscribers</p>
            <p className="text-lg font-bold text-foreground mt-0.5">{latestSnapshot.activeSubscriptions.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              +{latestSnapshot.newTrials} new · -{latestSnapshot.churnedSubscriptions} churned
            </p>
          </div>
          <div className="rounded-lg bg-rose-50 dark:bg-rose-950/20 p-3">
            <p className="text-[10px] font-medium text-rose-600 dark:text-rose-400 uppercase tracking-wider">Burn Rate</p>
            <p className="text-lg font-bold text-foreground mt-0.5">{formatCurrency(latestSnapshot.burnRateCalculated)}/mo</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {churnRate.toFixed(1)}% churn rate
            </p>
          </div>
        </div>

        <Separator />

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 flex-1"
            onClick={handleCopyReport}
          >
            {copied ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 flex-1"
            onClick={handleDownloadReport}
          >
            <Download className="size-3.5" />
            Download
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5 flex-1"
            onClick={handlePrintReport}
          >
            <Printer className="size-3.5" />
            Print
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
