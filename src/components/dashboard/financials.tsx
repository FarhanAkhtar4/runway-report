"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import { Download, ArrowUpDown, TrendingDown, TrendingUp } from "lucide-react";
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

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const sortedSnapshots = snapshots
    ? [...snapshots].sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (typeof aVal === "string" && typeof bVal === "string") {
          return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        return sortDir === "asc"
          ? (aVal as number) - (bVal as number)
          : (bVal as number) - (aVal as number);
      })
    : [];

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
        <Button variant="outline" size="sm" className="gap-2" onClick={() => handleExportCSV(sortedSnapshots)}>
          <Download className="size-3.5" />
          Export CSV
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Financial Snapshots</CardTitle>
          <CardDescription>
            {sortedSnapshots.length} snapshot{sortedSnapshots.length !== 1 ? "s" : ""} recorded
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
                    className={
                      s.runwayMonths < 3
                        ? "bg-rose-50/50 dark:bg-rose-950/10"
                        : s.runwayMonths < 6
                        ? "bg-amber-50/50 dark:bg-amber-950/10"
                        : ""
                    }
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
    </motion.div>
  );
}
