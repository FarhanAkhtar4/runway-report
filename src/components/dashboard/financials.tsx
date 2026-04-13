"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  Download,
  ArrowUpDown,
  TrendingDown,
  TrendingUp,
  DollarSign,
  UserPlus,
  Flame,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useSnapshots, type FinancialSnapshot } from "./hooks";
import { SnapshotDetailModal } from "./snapshot-detail-modal";
import { ChurnRateChart } from "./churn-rate-chart";
import { MrrGrowthChart } from "./mrr-growth-chart";
import { PeriodSelector, type PeriodValue } from "./period-selector";

type SortKey = "date" | "mrr" | "activeSubscriptions" | "cashBalance" | "burnRateCalculated" | "runwayMonths";
type SortDir = "asc" | "desc";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function getRunwayBadge(months: number) {
  if (months > 6)
    return (
      <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border-0">
        {months.toFixed(1)}mo
      </Badge>
    );
  if (months >= 3)
    return (
      <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 border-0">
        {months.toFixed(1)}mo
      </Badge>
    );
  return (
    <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 border-0">
      {months.toFixed(1)}mo
    </Badge>
    );
}

function SortIcon({ column, sortKey, sortDir }: { column: SortKey; sortKey: SortKey; sortDir: SortDir }) {
  if (sortKey !== column) return <ArrowUpDown className="size-3 ml-1 opacity-40" />;
  return sortDir === "asc" ? (
    <TrendingUp className="size-3 ml-1" />
  ) : (
    <TrendingDown className="size-3 ml-1" />
  );
}

export function Financials() {
  const { data: snapshots, isLoading, error } = useSnapshots();
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedSnapshot, setSelectedSnapshot] = useState<FinancialSnapshot | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [period, setPeriod] = useState<PeriodValue>("12W");

  // Filter snapshots based on period selection
  const filteredSnapshots = useMemo(() => {
    if (!snapshots) return [];
    const sorted = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
    if (period === "All") return sorted;
    const weeks = period === "4W" ? 4 : period === "8W" ? 8 : 12;
    return sorted.slice(-weeks);
  }, [snapshots, period]);

  const sortedSnapshots = useMemo(() =>
    filteredSnapshots
      ? [...filteredSnapshots].sort((a, b) => {
          const aVal = a[sortKey];
          const bVal = b[sortKey];
          if (typeof aVal === "string" && typeof bVal === "string") {
            return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
          }
          return sortDir === "asc"
            ? (aVal as number) - (bVal as number)
            : (bVal as number) - (aVal as number);
        })
      : [],
    [filteredSnapshots, sortKey, sortDir]
  );

  // Compute summary stats
  const summaryStats = useMemo(() => {
    if (!filteredSnapshots || filteredSnapshots.length === 0) {
      return { avgMrr: 0, totalNewTrials: 0, avgChurnRate: 0, bestRunway: 0 };
    }
    const avgMrr = filteredSnapshots.reduce((sum, s) => sum + s.mrr, 0) / filteredSnapshots.length;
    const totalNewTrials = filteredSnapshots.reduce((sum, s) => sum + s.newTrials, 0);
    const churnRates = filteredSnapshots
      .filter((s) => s.activeSubscriptions > 0)
      .map((s) => (s.churnedSubscriptions / s.activeSubscriptions) * 100);
    const avgChurnRate = churnRates.length > 0 ? churnRates.reduce((a, b) => a + b, 0) / churnRates.length : 0;
    const bestRunway = Math.max(...filteredSnapshots.map((s) => s.runwayMonths));
    return { avgMrr, totalNewTrials, avgChurnRate, bestRunway };
  }, [filteredSnapshots]);

  // Find previous snapshot for the modal (uses full dataset, not filtered)
  const previousSnapshot = useMemo(() => {
    if (!selectedSnapshot || !snapshots) return null;
    const sorted = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
    const idx = sorted.findIndex((s) => s.id === selectedSnapshot.id);
    return idx > 0 ? sorted[idx - 1] : null;
  }, [selectedSnapshot, snapshots]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const handleRowClick = (snapshot: FinancialSnapshot) => {
    setSelectedSnapshot(snapshot);
    setModalOpen(true);
  };

  const handleExportCSV = (data: FinancialSnapshot[]) => {
    const headers = ["Date", "MRR", "Active Subscriptions", "New Trials", "Churned", "Cash Balance", "Burn Rate", "Runway (months)"];
    const rows = data.map((s) => [
      s.date,
      s.mrr.toFixed(2),
      s.activeSubscriptions.toString(),
      s.newTrials.toString(),
      s.churnedSubscriptions.toString(),
      s.cashBalance.toFixed(2),
      s.burnRateCalculated.toFixed(2),
      s.runwayMonths.toFixed(1),
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `runway-report-financials-${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-40 bg-accent rounded animate-pulse" />
        <Card>
          <CardContent className="p-6">
            <div className="space-y-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-10 bg-accent rounded animate-pulse" />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h3 className="text-lg font-semibold mb-2">Failed to load financial data</h3>
        <p className="text-muted-foreground text-sm">{error.message}</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Financials</h1>
          <p className="text-muted-foreground text-sm mt-1">
            All weekly financial snapshots
          </p>
        </div>
        <div className="flex items-center gap-3">
          <PeriodSelector value={period} onChange={setPeriod} />
          <Button variant="outline" size="sm" className="gap-2" onClick={() => handleExportCSV(sortedSnapshots)}>
            <Download className="size-3.5" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Summary Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.0 }}
          className="rounded-lg border bg-card p-4 space-y-1"
        >
          <div className="flex items-center gap-2">
            <div className="rounded-md p-1.5 bg-emerald-100 dark:bg-emerald-900/40">
              <DollarSign className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-xs text-muted-foreground">Average MRR</span>
          </div>
          <span className="text-lg font-semibold tracking-tight">
            {formatCurrency(summaryStats.avgMrr)}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.05 }}
          className="rounded-lg border bg-card p-4 space-y-1"
        >
          <div className="flex items-center gap-2">
            <div className="rounded-md p-1.5 bg-violet-100 dark:bg-violet-900/40">
              <UserPlus className="size-3.5 text-violet-600 dark:text-violet-400" />
            </div>
            <span className="text-xs text-muted-foreground">Total New Trials</span>
          </div>
          <span className="text-lg font-semibold tracking-tight">
            {summaryStats.totalNewTrials.toLocaleString()}
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.1 }}
          className="rounded-lg border bg-card p-4 space-y-1"
        >
          <div className="flex items-center gap-2">
            <div className="rounded-md p-1.5 bg-rose-100 dark:bg-rose-900/40">
              <Flame className="size-3.5 text-rose-600 dark:text-rose-400" />
            </div>
            <span className="text-xs text-muted-foreground">Avg Churn Rate</span>
          </div>
          <span className="text-lg font-semibold tracking-tight">
            {summaryStats.avgChurnRate.toFixed(2)}%
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.15 }}
          className="rounded-lg border bg-card p-4 space-y-1"
        >
          <div className="flex items-center gap-2">
            <div className="rounded-md p-1.5 bg-emerald-100 dark:bg-emerald-900/40">
              <Clock className="size-3.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-xs text-muted-foreground">Best Runway</span>
          </div>
          <span className="text-lg font-semibold tracking-tight">
            {summaryStats.bestRunway.toFixed(1)} mo
          </span>
        </motion.div>
      </div>

      {/* Churn Rate Chart */}
      {filteredSnapshots && filteredSnapshots.length > 0 && (
        <ChurnRateChart snapshots={filteredSnapshots} />
      )}

      {/* MRR Growth Rate Chart */}
      {filteredSnapshots && filteredSnapshots.length > 1 && (
        <MrrGrowthChart snapshots={filteredSnapshots} />
      )}

      {/* Financial Snapshots Table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Financial Snapshots</CardTitle>
          <CardDescription>
            {sortedSnapshots.length} snapshot{sortedSnapshots.length !== 1 ? "s" : ""} recorded — click a row for details
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="max-h-[600px] overflow-y-auto custom-scrollbar">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("date")}
                  >
                    <span className="flex items-center">
                      Date
                      <SortIcon column="date" sortKey={sortKey} sortDir={sortDir} />
                    </span>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("mrr")}
                  >
                    <span className="flex items-center">
                      MRR
                      <SortIcon column="mrr" sortKey={sortKey} sortDir={sortDir} />
                    </span>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("activeSubscriptions")}
                  >
                    <span className="flex items-center">
                      Subscriptions
                      <SortIcon column="activeSubscriptions" sortKey={sortKey} sortDir={sortDir} />
                    </span>
                  </TableHead>
                  <TableHead>New Trials</TableHead>
                  <TableHead>Churned</TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("cashBalance")}
                  >
                    <span className="flex items-center">
                      Cash Balance
                      <SortIcon column="cashBalance" sortKey={sortKey} sortDir={sortDir} />
                    </span>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("burnRateCalculated")}
                  >
                    <span className="flex items-center">
                      Burn Rate
                      <SortIcon column="burnRateCalculated" sortKey={sortKey} sortDir={sortDir} />
                    </span>
                  </TableHead>
                  <TableHead
                    className="cursor-pointer hover:bg-muted/50 select-none"
                    onClick={() => handleSort("runwayMonths")}
                  >
                    <span className="flex items-center">
                      Runway
                      <SortIcon column="runwayMonths" sortKey={sortKey} sortDir={sortDir} />
                    </span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedSnapshots.map((s: FinancialSnapshot) => (
                  <TableRow
                    key={s.id}
                    className={`cursor-pointer hover:bg-muted/50 transition-colors ${
                      s.runwayMonths < 3
                        ? "bg-rose-50/50 dark:bg-rose-950/10"
                        : s.runwayMonths < 6
                        ? "bg-amber-50/50 dark:bg-amber-950/10"
                        : ""
                    }`}
                    onClick={() => handleRowClick(s)}
                  >
                    <TableCell className="font-medium">
                      {format(parseISO(s.date), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell>{formatCurrency(s.mrr)}</TableCell>
                    <TableCell>{s.activeSubscriptions}</TableCell>
                    <TableCell>
                      <span className="text-emerald-600 dark:text-emerald-400">
                        +{s.newTrials}
                      </span>
                    </TableCell>
                    <TableCell>
                      <span className="text-rose-600 dark:text-rose-400">
                        -{s.churnedSubscriptions}
                      </span>
                    </TableCell>
                    <TableCell>{formatCurrency(s.cashBalance)}</TableCell>
                    <TableCell>
                      <span className="text-amber-600 dark:text-amber-400">
                        {formatCurrency(s.burnRateCalculated)}
                      </span>
                    </TableCell>
                    <TableCell>{getRunwayBadge(s.runwayMonths)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Snapshot Detail Modal */}
      <SnapshotDetailModal
        snapshot={selectedSnapshot}
        previousSnapshot={previousSnapshot}
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </motion.div>
  );
}
