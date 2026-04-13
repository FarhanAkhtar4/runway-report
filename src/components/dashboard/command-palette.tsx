"use client";

import { useState, useCallback, useMemo } from "react";
import {
  LayoutDashboard,
  DollarSign,
  FileText,
  Plug,
  Settings,
  Sparkles,
  RefreshCw,
  Download,
  Moon,
  Activity,
  Eye,
  ChevronRight,
  Clock,
} from "lucide-react";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
  CommandShortcut,
  CommandSeparator,
} from "@/components/ui/command";
import type { TabId } from "./layout";
import { toast } from "sonner";

// ── Command Definition ──────────────────────────────────────────────
interface CommandDef {
  id: string;
  title: string;
  icon: React.ReactNode;
  shortcut?: string;
  category: "navigation" | "actions" | "quickViews";
  action: () => void;
}

// ── Recent Commands Storage ─────────────────────────────────────────
const STORAGE_KEY = "runway-report-recent-commands";
const MAX_RECENT = 3;

function getRecentCommands(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveRecentCommand(id: string) {
  try {
    const recent = getRecentCommands().filter((r) => r !== id);
    recent.unshift(id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recent.slice(0, MAX_RECENT)));
  } catch {
    // Silently fail if localStorage is not available
  }
}

// ── Props ───────────────────────────────────────────────────────────
interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTabChange: (tab: TabId) => void;
  onSync: () => void;
  onGenerateBrief: () => void;
  onExportCSV: () => void;
  onToggleTheme: () => void;
}

// ── Component ───────────────────────────────────────────────────────
export function CommandPalette({
  open,
  onOpenChange,
  onTabChange,
  onSync,
  onGenerateBrief,
  onExportCSV,
  onToggleTheme,
}: CommandPaletteProps) {
  // Version counter to force re-read of recent commands from localStorage
  const [recentVersion, setRecentVersion] = useState(0);

  const executeCommand = useCallback(
    (cmd: CommandDef) => {
      saveRecentCommand(cmd.id);
      setRecentVersion((v) => v + 1);
      onOpenChange(false);
      cmd.action();
    },
    [onOpenChange]
  );

  // ── Build all commands ──────────────────────────────────────────────
  const commands: CommandDef[] = useMemo(
    () => [
      // Navigation
      {
        id: "nav-dashboard",
        title: "Go to Dashboard",
        icon: <LayoutDashboard className="size-4" />,
        category: "navigation",
        action: () => onTabChange("dashboard"),
      },
      {
        id: "nav-financials",
        title: "Go to Financials",
        icon: <DollarSign className="size-4" />,
        category: "navigation",
        action: () => onTabChange("financials"),
      },
      {
        id: "nav-briefs",
        title: "Go to Briefs",
        icon: <FileText className="size-4" />,
        category: "navigation",
        action: () => onTabChange("briefs"),
      },
      {
        id: "nav-integrations",
        title: "Go to Integrations",
        icon: <Plug className="size-4" />,
        category: "navigation",
        action: () => onTabChange("integrations"),
      },
      {
        id: "nav-settings",
        title: "Go to Settings",
        icon: <Settings className="size-4" />,
        category: "navigation",
        action: () => onTabChange("settings"),
      },

      // Actions
      {
        id: "action-generate-brief",
        title: "Generate New Brief",
        icon: <Sparkles className="size-4" />,
        shortcut: "⌘B",
        category: "actions",
        action: () => {
          onGenerateBrief();
        },
      },
      {
        id: "action-sync",
        title: "Sync Data",
        icon: <RefreshCw className="size-4" />,
        shortcut: "⌘S",
        category: "actions",
        action: onSync,
      },
      {
        id: "action-export-csv",
        title: "Export CSV",
        icon: <Download className="size-4" />,
        shortcut: "⌘E",
        category: "actions",
        action: onExportCSV,
      },
      {
        id: "action-toggle-dark",
        title: "Toggle Dark Mode",
        icon: <Moon className="size-4" />,
        shortcut: "⌘D",
        category: "actions",
        action: onToggleTheme,
      },

      // Quick Views
      {
        id: "quick-health",
        title: "Show Health Score",
        icon: <Activity className="size-4" />,
        category: "quickViews",
        action: () => {
          onTabChange("dashboard");
          toast.info("Health Score is visible in the top-right of the Dashboard");
        },
      },
      {
        id: "quick-latest-brief",
        title: "Show Latest Brief",
        icon: <FileText className="size-4" />,
        category: "quickViews",
        action: () => {
          onTabChange("briefs");
          toast.info("Showing the latest AI-generated brief");
        },
      },
      {
        id: "quick-unit-economics",
        title: "Show Unit Economics",
        icon: <Eye className="size-4" />,
        category: "quickViews",
        action: () => {
          onTabChange("dashboard");
          toast.info("Unit Economics card is in the Dashboard overview");
        },
      },
    ],
    [onTabChange, onSync, onGenerateBrief, onExportCSV, onToggleTheme]
  );

  // ── Build recent commands list ──────────────────────────────────────
  const recentIds = useMemo(() => {
    // recentVersion ensures we re-read from localStorage after executing a command
    void recentVersion;
    return getRecentCommands();
  }, [recentVersion, open]);

  const recentCommands = useMemo(
    () =>
      recentIds
        .map((id) => commands.find((c) => c.id === id))
        .filter((c): c is CommandDef => c !== undefined),
    [recentIds, commands]
  );

  const navigationCommands = commands.filter((c) => c.category === "navigation");
  const actionCommands = commands.filter((c) => c.category === "actions");
  const quickViewCommands = commands.filter((c) => c.category === "quickViews");

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Command Palette"
      description="Search for a command to run..."
      className="sm:max-w-lg"
      showCloseButton={false}
    >
      <CommandInput placeholder="Type a command or search…" />
      <CommandList>
        <CommandEmpty>
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="flex items-center justify-center size-10 rounded-full bg-muted mb-3">
              <Clock className="size-4 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-muted-foreground">
              No commands found
            </p>
            <p className="text-xs text-muted-foreground/60 mt-1">
              Try a different search term
            </p>
          </div>
        </CommandEmpty>

        {/* Recent Commands */}
        {recentCommands.length > 0 && (
          <>
            <CommandGroup heading="Recent">
              {recentCommands.map((cmd) => (
                <CommandItem
                  key={cmd.id}
                  value={cmd.title}
                  onSelect={() => executeCommand(cmd)}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <span className="flex items-center justify-center size-5 rounded bg-muted/50 text-muted-foreground">
                    {cmd.icon}
                  </span>
                  <span className="flex-1">{cmd.title}</span>
                  {cmd.shortcut && (
                    <CommandShortcut>{cmd.shortcut}</CommandShortcut>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {/* Navigation */}
        <CommandGroup heading="Navigation">
          {navigationCommands.map((cmd) => (
            <CommandItem
              key={cmd.id}
              value={cmd.title}
              onSelect={() => executeCommand(cmd)}
              className="flex items-center gap-3 cursor-pointer"
            >
              <span className="flex items-center justify-center size-5 rounded bg-emerald-100/50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400">
                {cmd.icon}
              </span>
              <span className="flex-1">{cmd.title}</span>
              <ChevronRight className="size-3 text-muted-foreground/50" />
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        {/* Actions */}
        <CommandGroup heading="Actions">
          {actionCommands.map((cmd) => (
            <CommandItem
              key={cmd.id}
              value={cmd.title}
              onSelect={() => executeCommand(cmd)}
              className="flex items-center gap-3 cursor-pointer"
            >
              <span className="flex items-center justify-center size-5 rounded bg-teal-100/50 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400">
                {cmd.icon}
              </span>
              <span className="flex-1">{cmd.title}</span>
              {cmd.shortcut && (
                <CommandShortcut>{cmd.shortcut}</CommandShortcut>
              )}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        {/* Quick Views */}
        <CommandGroup heading="Quick Views">
          {quickViewCommands.map((cmd) => (
            <CommandItem
              key={cmd.id}
              value={cmd.title}
              onSelect={() => executeCommand(cmd)}
              className="flex items-center gap-3 cursor-pointer"
            >
              <span className="flex items-center justify-center size-5 rounded bg-sky-100/50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400">
                {cmd.icon}
              </span>
              <span className="flex-1">{cmd.title}</span>
              {cmd.shortcut && (
                <CommandShortcut>{cmd.shortcut}</CommandShortcut>
              )}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>

      {/* Footer hint */}
      <div className="flex items-center justify-between px-3 py-2 border-t text-[11px] text-muted-foreground/60">
        <span>↑↓ Navigate · ↵ Select · Esc Close</span>
        <span>⌘K to toggle</span>
      </div>
    </CommandDialog>
  );
}
