"use client";

import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Target,
  Plus,
  X,
  TrendingUp,
  Clock,
  DollarSign,
  Users,
  Zap,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { FinancialSnapshot } from "./hooks";
import { toast } from "sonner";

interface Goal {
  id: string;
  type: "mrr" | "runway" | "churn" | "subscriptions" | "cash";
  label: string;
  target: number;
  current: number;
  unit: string;
  icon: React.ReactNode;
  color: string;
  colorLight: string;
}

interface GoalTrackerProps {
  latestSnapshot: FinancialSnapshot | null;
}

const goalTypes = [
  { type: "mrr" as const, label: "MRR Target", unit: "$", icon: <DollarSign className="size-3.5" />, color: "text-emerald-600 dark:text-emerald-400", colorLight: "bg-emerald-100 dark:bg-emerald-900/40" },
  { type: "runway" as const, label: "Runway Target", unit: "mo", icon: <Clock className="size-3.5" />, color: "text-amber-600 dark:text-amber-400", colorLight: "bg-amber-100 dark:bg-amber-900/40" },
  { type: "subscriptions" as const, label: "Subscriptions Target", unit: "", icon: <Users className="size-3.5" />, color: "text-teal-600 dark:text-teal-400", colorLight: "bg-teal-100 dark:bg-teal-900/40" },
  { type: "churn" as const, label: "Churn Rate Target", unit: "%", icon: <Zap className="size-3.5" />, color: "text-rose-600 dark:text-rose-400", colorLight: "bg-rose-100 dark:bg-rose-900/40" },
  { type: "cash" as const, label: "Cash Balance Target", unit: "$", icon: <DollarSign className="size-3.5" />, color: "text-slate-600 dark:text-slate-400", colorLight: "bg-slate-100 dark:bg-slate-800/40" },
];

function getCurrentValue(type: Goal["type"], snapshot: FinancialSnapshot): number {
  switch (type) {
    case "mrr": return snapshot.mrr;
    case "runway": return snapshot.runwayMonths;
    case "subscriptions": return snapshot.activeSubscriptions;
    case "churn": return snapshot.activeSubscriptions > 0
      ? (snapshot.churnedSubscriptions / snapshot.activeSubscriptions) * 100
      : 0;
    case "cash": return snapshot.cashBalance;
  }
}

function formatGoalValue(value: number, type: Goal["type"]): string {
  if (type === "mrr" || type === "cash") {
    if (value >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `$${(value / 1000).toFixed(1)}K`;
    return `$${value.toFixed(0)}`;
  }
  if (type === "churn") return `${value.toFixed(1)}%`;
  if (type === "runway") return `${value.toFixed(1)} mo`;
  return Math.round(value).toLocaleString();
}

export function GoalTracker({ latestSnapshot }: GoalTrackerProps) {
  const [goals, setGoals] = useState<Goal[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("runway-report-goals");
      if (saved) {
        const parsed = JSON.parse(saved);
        // Update current values from latest snapshot
        if (latestSnapshot) {
          return parsed.map((g: Goal) => ({
            ...g,
            current: getCurrentValue(g.type, latestSnapshot),
          }));
        }
        return parsed;
      }
    } catch { /* ignore */ }

    // Default goals
    if (latestSnapshot) {
      return [
        {
          id: "default-mrr",
          type: "mrr" as const,
          label: "MRR Target",
          target: 75000,
          current: latestSnapshot.mrr,
          unit: "$",
          icon: <DollarSign className="size-3.5" />,
          color: "text-emerald-600 dark:text-emerald-400",
          colorLight: "bg-emerald-100 dark:bg-emerald-900/40",
        },
        {
          id: "default-runway",
          type: "runway" as const,
          label: "Runway Target",
          target: 12,
          current: latestSnapshot.runwayMonths,
          unit: "mo",
          icon: <Clock className="size-3.5" />,
          color: "text-amber-600 dark:text-amber-400",
          colorLight: "bg-amber-100 dark:bg-amber-900/40",
        },
      ];
    }
    return [];
  });

  const [dialogOpen, setDialogOpen] = useState(false);
  const [newGoalType, setNewGoalType] = useState<Goal["type"]>("mrr");
  const [newGoalTarget, setNewGoalTarget] = useState("");
  const [showCompleted, setShowCompleted] = useState(false);

  // Save goals to localStorage
  const saveGoals = (updatedGoals: Goal[]) => {
    setGoals(updatedGoals);
    try {
      localStorage.setItem("runway-report-goals", JSON.stringify(updatedGoals));
    } catch { /* ignore */ }
  };

  // Update current values when snapshot changes
  const updatedGoals = useMemo(() => {
    if (!latestSnapshot) return goals;
    return goals.map((g) => ({
      ...g,
      current: getCurrentValue(g.type, latestSnapshot),
    }));
  }, [goals, latestSnapshot]);

  const handleAddGoal = () => {
    const target = parseFloat(newGoalTarget);
    if (isNaN(target) || target <= 0) {
      toast.error("Please enter a valid target value");
      return;
    }

    const typeConfig = goalTypes.find((t) => t.type === newGoalType);
    if (!typeConfig) return;

    const current = latestSnapshot ? getCurrentValue(newGoalType, latestSnapshot) : 0;

    const newGoal: Goal = {
      id: `goal-${Date.now()}`,
      type: newGoalType,
      label: typeConfig.label,
      target,
      current,
      unit: typeConfig.unit,
      icon: typeConfig.icon,
      color: typeConfig.color,
      colorLight: typeConfig.colorLight,
    };

    saveGoals([...updatedGoals, newGoal]);
    setNewGoalTarget("");
    setDialogOpen(false);
    toast.success("Goal added!");
  };

  const handleRemoveGoal = (id: string) => {
    saveGoals(updatedGoals.filter((g) => g.id !== id));
    toast.success("Goal removed");
  };

  const getProgress = (goal: Goal) => {
    if (goal.type === "churn") {
      // For churn, lower is better — 100% means at 0, 0% means at target
      if (goal.current <= 0) return 100;
      return Math.max(0, Math.min(100, ((goal.target - goal.current) / goal.target) * 100));
    }
    return Math.min(100, (goal.current / goal.target) * 100);
  };

  const isGoalComplete = (goal: Goal) => {
    if (goal.type === "churn") return goal.current <= goal.target;
    return goal.current >= goal.target;
  };

  const activeGoals = updatedGoals.filter((g) => !isGoalComplete(g));
  const completedGoals = updatedGoals.filter(isGoalComplete);

  if (!latestSnapshot) return null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-9 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-md">
              <Target className="size-4" />
            </div>
            <div>
              <CardTitle className="text-base">Financial Goals</CardTitle>
              <CardDescription>
                {activeGoals.length} active · {completedGoals.length} completed
              </CardDescription>
            </div>
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1.5">
                <Plus className="size-3.5" />
                Add Goal
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Financial Goal</DialogTitle>
                <DialogDescription>
                  Set a target for your key financial metrics
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Goal Type</Label>
                  <div className="flex flex-wrap gap-2">
                    {goalTypes.map((gt) => (
                      <Button
                        key={gt.type}
                        variant={newGoalType === gt.type ? "default" : "outline"}
                        size="sm"
                        onClick={() => setNewGoalType(gt.type)}
                        className={newGoalType === gt.type ? "bg-emerald-600 hover:bg-emerald-700 text-white" : ""}
                      >
                        {gt.icon}
                        <span className="ml-1.5">{gt.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Target Value</Label>
                  <div className="flex items-center gap-2">
                    {goalTypes.find((g) => g.type === newGoalType)?.unit === "$" && (
                      <span className="text-sm text-muted-foreground">$</span>
                    )}
                    <Input
                      type="number"
                      value={newGoalTarget}
                      onChange={(e) => setNewGoalTarget(e.target.value)}
                      placeholder="Enter target"
                      className="flex-1"
                    />
                    {goalTypes.find((g) => g.type === newGoalType)?.unit && goalTypes.find((g) => g.type === newGoalType)?.unit !== "$" && (
                      <span className="text-sm text-muted-foreground">
                        {goalTypes.find((g) => g.type === newGoalType)?.unit}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Current: {formatGoalValue(
                      getCurrentValue(newGoalType, latestSnapshot),
                      newGoalType
                    )}
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddGoal} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  Add Goal
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {activeGoals.length === 0 && completedGoals.length === 0 && (
          <div className="text-center py-8">
            <Target className="size-8 mx-auto mb-2 text-muted-foreground/40" />
            <p className="text-sm text-muted-foreground">No goals set yet</p>
            <p className="text-xs text-muted-foreground mt-1">
              Click &quot;Add Goal&quot; to set your first financial target
            </p>
          </div>
        )}

        {activeGoals.map((goal, index) => {
          const progress = getProgress(goal);
          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05, duration: 0.2 }}
              className="rounded-lg border p-3 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`flex items-center justify-center size-6 rounded ${goal.colorLight} ${goal.color}`}>
                    {goal.icon}
                  </div>
                  <span className="text-sm font-medium">{goal.label}</span>
                </div>
                <button
                  onClick={() => handleRemoveGoal(goal.id)}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="size-3.5" />
                </button>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {formatGoalValue(goal.current, goal.type)} of {formatGoalValue(goal.target, goal.type)}
                  </span>
                  <span className={`font-medium ${goal.color}`}>
                    {progress.toFixed(0)}%
                  </span>
                </div>
                <Progress value={progress} className="h-1.5" />
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-muted-foreground">
                    {goal.type === "churn"
                      ? `${formatGoalValue(goal.current, goal.type)} current (target: ≤${formatGoalValue(goal.target, goal.type)})`
                      : `${formatGoalValue(goal.target - goal.current, goal.type)} to go`
                    }
                  </span>
                  <TrendingUp className={`size-3 ${progress >= 75 ? goal.color : "text-muted-foreground"}`} />
                </div>
              </div>
            </motion.div>
          );
        })}

        {completedGoals.length > 0 && (
          <div className="pt-2">
            <button
              onClick={() => setShowCompleted(!showCompleted)}
              className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              {showCompleted ? <ChevronUp className="size-3" /> : <ChevronDown className="size-3" />}
              {completedGoals.length} completed goal{completedGoals.length !== 1 ? "s" : ""}
            </button>
            {showCompleted && (
              <div className="mt-2 space-y-2">
                {completedGoals.map((goal) => (
                  <div
                    key={goal.id}
                    className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-950/10 p-3 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                      <span className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">
                        {goal.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-emerald-600 dark:text-emerald-400">
                        {formatGoalValue(goal.current, goal.type)}
                      </span>
                      <button
                        onClick={() => handleRemoveGoal(goal.id)}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        <X className="size-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
