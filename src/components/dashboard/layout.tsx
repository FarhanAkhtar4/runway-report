"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  DollarSign,
  FileText,
  Plug,
  Settings,
  RefreshCw,
  Moon,
  Sun,
  Plane,
  Search,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { useWeeklySync, useDashboard, useBriefs, useSnapshots, useIntegrations } from "./hooks";
import { NotificationCenter } from "./notification-center";
import { CommandPalette } from "./command-palette";
import { toast } from "sonner";

export type TabId = "dashboard" | "financials" | "briefs" | "integrations" | "settings";

interface NavItem {
  id: TabId;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="size-4" /> },
  { id: "financials", label: "Financials", icon: <DollarSign className="size-4" /> },
  { id: "briefs", label: "Briefs", icon: <FileText className="size-4" /> },
  { id: "integrations", label: "Integrations", icon: <Plug className="size-4" /> },
  { id: "settings", label: "Settings", icon: <Settings className="size-4" /> },
];

interface DashboardLayoutProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  children: React.ReactNode;
  orgName?: string;
}

export function DashboardLayout({
  activeTab,
  onTabChange,
  children,
  orgName = "My Organization",
}: DashboardLayoutProps) {
  const { theme, setTheme } = useTheme();
  const weeklySync = useWeeklySync();
  const { data: dashboardData } = useDashboard();
  const { data: briefsData } = useBriefs();
  const { data: snapshotsData } = useSnapshots();
  const { data: integrationsData } = useIntegrations();

  // Compute badge counts
  const draftBriefsCount = briefsData?.filter((b) => b.status === "draft").length ?? 0;
  const disconnectedCount = integrationsData ? 3 - integrationsData.length : 3; // 3 total providers

  const navItemsWithBadges: NavItem[] = [
    { id: "dashboard", label: "Dashboard", icon: <LayoutDashboard className="size-4" /> },
    { id: "financials", label: "Financials", icon: <DollarSign className="size-4" /> },
    { id: "briefs", label: "Briefs", icon: <FileText className="size-4" />, badge: draftBriefsCount || undefined },
    { id: "integrations", label: "Integrations", icon: <Plug className="size-4" />, badge: disconnectedCount || undefined },
    { id: "settings", label: "Settings", icon: <Settings className="size-4" /> },
  ];
  const [syncing, setSyncing] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      await weeklySync.mutateAsync({ orgId: "demo" });
      toast.success("Weekly sync completed successfully");
    } catch {
      toast.error("Sync failed. Please try again.");
    } finally {
      setSyncing(false);
    }
  };

  const handleGenerateBrief = useCallback(() => {
    // Trigger brief generation — the Briefs tab handles this via its own hook
    onTabChange("briefs");
    toast.info("Generate a brief from the Briefs tab");
  }, [onTabChange]);

  const handleExportCSV = useCallback(() => {
    if (!snapshotsData || snapshotsData.length === 0) {
      toast.error("No data to export");
      return;
    }
    const headers = ["Date", "MRR", "Active Subscriptions", "New Trials", "Churned", "Cash Balance", "Burn Rate", "Runway (months)"];
    const rows = snapshotsData
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((s) => [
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
    toast.success("CSV exported successfully");
  }, [snapshotsData]);

  const handleToggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  // ── Keyboard listener for Cmd+K / Ctrl+K ─────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="min-h-screen flex flex-col bg-background">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
          <div className="flex items-center justify-between h-14 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-400/30 rounded-lg blur-sm" />
                  <div className="relative flex items-center justify-center size-8 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
                    <Plane className="size-4" />
                  </div>
                </div>
                <span className="font-bold text-lg tracking-tight hidden sm:block">
                  <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">Runway</span>{" "}
                  <span className="text-foreground">Report</span>
                </span>
              </div>
              <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                <span className="text-border">|</span>
                <span className="flex items-center gap-1.5">
                  <div className="size-1.5 rounded-full bg-emerald-500" />
                  {orgName}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Command Palette Trigger Hint */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setCommandOpen(true)}
                    className="hidden sm:flex items-center gap-2 h-9 px-3 rounded-lg border bg-muted/50 text-muted-foreground text-sm hover:bg-muted transition-colors"
                  >
                    <Search className="size-3.5" />
                    <span className="text-xs">Search</span>
                    <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
                      <span className="text-xs">⌘</span>K
                    </kbd>
                  </button>
                </TooltipTrigger>
                <TooltipContent>Open command palette</TooltipContent>
              </Tooltip>

              {/* Mobile trigger */}
              <Button
                variant="ghost"
                size="icon"
                className="sm:hidden size-9 hover:bg-accent"
                onClick={() => setCommandOpen(true)}
              >
                <Search className="size-4" />
                <span className="sr-only">Open command palette</span>
              </Button>

              <NotificationCenter
                latestSnapshot={dashboardData?.latestSnapshot ?? null}
                previousSnapshot={dashboardData?.previousSnapshot ?? null}
                briefs={briefsData}
              />

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleToggleTheme}
                    className="size-9 hover:bg-accent"
                  >
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={theme}
                        initial={{ rotate: -90, opacity: 0 }}
                        animate={{ rotate: 0, opacity: 1 }}
                        exit={{ rotate: 90, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        {theme === "dark" ? (
                          <Sun className="size-4" />
                        ) : (
                          <Moon className="size-4" />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Toggle theme</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSync}
                    disabled={syncing}
                    className="gap-2 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 dark:hover:bg-emerald-950/30 dark:hover:text-emerald-400 dark:hover:border-emerald-800 transition-colors"
                  >
                    <RefreshCw
                      className={`size-3.5 ${syncing ? "animate-spin" : ""}`}
                    />
                    <span className="hidden sm:inline">Sync</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Trigger weekly sync</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar — Desktop */}
        <aside className="hidden md:flex w-56 flex-col border-r bg-gradient-to-b from-muted/40 via-muted/20 to-muted/10">
          <nav className="flex-1 p-3 space-y-1">
            {navItemsWithBadges.map((item) => (
              <motion.button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 relative ${
                  activeTab === item.id
                    ? "sidebar-active-gradient text-white shadow-md"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {activeTab === item.id && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 sidebar-active-gradient rounded-lg"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-3">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge && item.badge > 0 && (
                  <span className={`relative z-10 ml-auto inline-flex items-center justify-center size-5 rounded-full text-[10px] font-bold ${
                    activeTab === item.id
                      ? "bg-white/20 text-white"
                      : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                  }`}>
                    {item.badge}
                  </span>
                )}
              </motion.button>
            ))}
          </nav>

          {/* Sidebar Bottom Section */}
          <div className="p-3 space-y-3 border-t">
            <div className="flex items-center gap-2 px-3 py-2">
              <div className="relative">
                <div className="size-2 rounded-full bg-emerald-500" />
                <div className="absolute inset-0 size-2 rounded-full bg-emerald-500 animate-ping opacity-40" />
              </div>
              <span className="text-xs text-muted-foreground">All systems live</span>
            </div>
            <div className="px-3 py-2 rounded-lg bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/30 dark:to-teal-950/20 border border-emerald-100 dark:border-emerald-900/30">
              <p className="text-[10px] font-medium text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">Pro Tip</p>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-500 mt-0.5">Press <kbd className="font-mono text-[10px] px-0.5 py-px rounded bg-emerald-100 dark:bg-emerald-900/50">⌘K</kbd> to open command palette</p>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1 overflow-y-auto pb-20 md:pb-0 dot-pattern">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="p-4 sm:p-6 lg:p-8"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Footer — Desktop (inside main area so sidebar doesn't push it) */}
          <footer className="hidden md:block border-t py-3 px-6 bg-gradient-to-r from-muted/30 via-muted/20 to-muted/30 mt-auto">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Powered by{" "}
                <span className="font-semibold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
                  Runway Report AI
                </span>
                {" · "}Your Fractional CFO Agent
              </p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1">
                  <div className="size-1.5 rounded-full bg-emerald-500" />
                  All systems operational
                </span>
                <span>v1.0</span>
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* Bottom Nav — Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t mobile-nav-glass safe-area-pb">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-2 min-w-[56px] rounded-lg transition-all duration-150 ${
                activeTab === item.id
                  ? "text-emerald-600"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <div className="relative">
                {item.icon}
                {activeTab === item.id && (
                  <motion.div
                    layoutId="mobile-nav-dot"
                    className="absolute -bottom-1 left-1/2 -translate-x-1/2 size-1 rounded-full bg-emerald-600"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                  />
                )}
              </div>
              <span className={`text-[10px] font-medium ${activeTab === item.id ? "text-emerald-600" : ""}`}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
      </div>

      {/* Command Palette */}
      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        onTabChange={onTabChange}
        onSync={handleSync}
        onGenerateBrief={handleGenerateBrief}
        onExportCSV={handleExportCSV}
        onToggleTheme={handleToggleTheme}
      />
    </TooltipProvider>
  );
}
