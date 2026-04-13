"use client";

import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  Bell,
  Database,
  Trash2,
  AlertTriangle,
  Save,
  Loader2,
  Calendar,
  Code2,
  Eye,
  Lock,
  RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useSeedData, useSettings, useUpdateSettings } from "./hooks";
import { toast } from "sonner";

type SyncFrequency = "daily" | "weekly" | "monthly";

const cardAnimation = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
};

export function Settings() {
  const { data: settings, isLoading: settingsLoading } = useSettings();
  const updateSettings = useUpdateSettings();
  const seedData = useSeedData();

  const [orgName, setOrgName] = useState("");
  const [notifications, setNotifications] = useState({
    weeklyBrief: true,
    runwayAlerts: true,
    syncComplete: false,
  });
  const [retention, setRetention] = useState("90");
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Sync Schedule state
  const [syncFrequency, setSyncFrequency] = useState<SyncFrequency>("weekly");

  // Display Preferences state
  const [compactView, setCompactView] = useState(false);
  const [showSparklines, setShowSparklines] = useState(true);
  const [currency, setCurrency] = useState("USD");

  // Populate form from persisted settings when they load
  useEffect(() => {
    if (settings) {
      setOrgName(settings.orgName);
      setNotifications({
        weeklyBrief: settings.weeklyBrief,
        runwayAlerts: settings.runwayAlerts,
        syncComplete: settings.syncComplete,
      });
      setSyncFrequency(settings.syncFrequency as SyncFrequency);
      setCompactView(settings.compactView);
      setShowSparklines(settings.showSparklines);
      setCurrency(settings.currency);
      setRetention(String(settings.retentionDays));
    }
  }, [settings]);

  const nextSyncEstimate = useMemo(() => {
    const now = new Date();
    const tomorrow9am = new Date(now);
    tomorrow9am.setDate(tomorrow9am.getDate() + 1);
    tomorrow9am.setHours(9, 0, 0, 0);

    const nextWeek9am = new Date(now);
    nextWeek9am.setDate(nextWeek9am.getDate() + (7 - nextWeek9am.getDay() + 1));
    nextWeek9am.setHours(9, 0, 0, 0);

    const nextMonth9am = new Date(now.getFullYear(), now.getMonth() + 1, 1, 9, 0, 0);

    switch (syncFrequency) {
      case "daily":
        return `Tomorrow at 9:00 AM`;
      case "weekly":
        return `${nextWeek9am.toLocaleDateString("en-US", { weekday: "long" })} at 9:00 AM`;
      case "monthly":
        return `${nextMonth9am.toLocaleDateString("en-US", { month: "long", day: "numeric" })} at 9:00 AM`;
      default:
        return "Tomorrow at 9:00 AM";
    }
  }, [syncFrequency]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings.mutateAsync({
        orgName,
        weeklyBrief: notifications.weeklyBrief,
        runwayAlerts: notifications.runwayAlerts,
        syncComplete: notifications.syncComplete,
        syncFrequency,
        compactView,
        showSparklines,
        currency,
        retentionDays: parseInt(retention, 10) || 90,
      });
      toast.success("Settings saved successfully");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setResetting(true);
    try {
      await seedData.mutateAsync();
      toast.success("Demo data has been reset");
    } catch {
      toast.error("Failed to reset demo data");
    } finally {
      setResetting(false);
    }
  };

  const handleRegenerateKey = (keyName: string) => {
    toast.success(`${keyName} regenerated successfully`);
  };

  // Loading state while settings are being fetched
  if (settingsLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="space-y-6 max-w-2xl"
      >
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage your organization and preferences
          </p>
        </div>
        <div className="flex items-center justify-center py-20">
          <Loader2 className="size-8 animate-spin text-emerald-600" />
          <span className="ml-3 text-muted-foreground">Loading settings...</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 max-w-2xl"
    >
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your organization and preferences
        </p>
      </div>

      {/* Organization */}
      <motion.div {...cardAnimation} transition={{ delay: 0 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Organization</CardTitle>
            </div>
            <CardDescription>Your organization details and branding</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="org-name">Organization Name</Label>
              <Input
                id="org-name"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="Enter organization name"
                className="max-w-sm"
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Notifications */}
      <motion.div {...cardAnimation} transition={{ delay: 0.05 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Notifications</CardTitle>
            </div>
            <CardDescription>Configure how you receive alerts and updates</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Weekly AI Brief</Label>
                <p className="text-xs text-muted-foreground">
                  Receive your AI-generated financial summary every week
                </p>
              </div>
              <Switch
                checked={notifications.weeklyBrief}
                onCheckedChange={(checked) =>
                  setNotifications((n) => ({ ...n, weeklyBrief: checked }))
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Runway Alerts</Label>
                <p className="text-xs text-muted-foreground">
                  Get notified when runway drops below critical thresholds
                </p>
              </div>
              <Switch
                checked={notifications.runwayAlerts}
                onCheckedChange={(checked) =>
                  setNotifications((n) => ({ ...n, runwayAlerts: checked }))
                }
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Sync Completion</Label>
                <p className="text-xs text-muted-foreground">
                  Notify when data sync finishes
                </p>
              </div>
              <Switch
                checked={notifications.syncComplete}
                onCheckedChange={(checked) =>
                  setNotifications((n) => ({ ...n, syncComplete: checked }))
                }
              />
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Sync Schedule */}
      <motion.div {...cardAnimation} transition={{ delay: 0.1 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Calendar className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Sync Schedule</CardTitle>
            </div>
            <CardDescription>Configure automatic data sync frequency</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              {(["daily", "weekly", "monthly"] as SyncFrequency[]).map((freq) => (
                <Button
                  key={freq}
                  variant={syncFrequency === freq ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSyncFrequency(freq)}
                  className={
                    syncFrequency === freq
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white capitalize"
                      : "capitalize"
                  }
                >
                  {freq}
                </Button>
              ))}
            </div>
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 p-3">
              <Calendar className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <p className="text-sm text-emerald-700 dark:text-emerald-300">
                Next sync: <span className="font-medium">{nextSyncEstimate}</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* API Configuration */}
      <motion.div {...cardAnimation} transition={{ delay: 0.15 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Code2 className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">API Configuration</CardTitle>
            </div>
            <CardDescription>Manage API keys and webhooks</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Stripe API Key */}
            <div className="space-y-2">
              <Label className="text-sm flex items-center gap-1.5">
                <Lock className="size-3 text-muted-foreground" />
                Stripe API Key
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value="sk_live_••••••••••••1234"
                  className="max-w-sm font-mono text-sm bg-muted/50"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 shrink-0"
                  onClick={() => handleRegenerateKey("Stripe API Key")}
                >
                  <RefreshCw className="size-3" />
                  Regenerate
                </Button>
              </div>
            </div>

            <Separator />

            {/* Webhook URL */}
            <div className="space-y-2">
              <Label className="text-sm flex items-center gap-1.5">
                <Lock className="size-3 text-muted-foreground" />
                Webhook URL
              </Label>
              <div className="flex items-center gap-2">
                <Input
                  readOnly
                  value="https://api.runwayreport.com/webhook/••••"
                  className="max-w-sm font-mono text-sm bg-muted/50"
                />
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 shrink-0"
                  onClick={() => handleRegenerateKey("Webhook URL")}
                >
                  <RefreshCw className="size-3" />
                  Regenerate
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Data Retention */}
      <motion.div {...cardAnimation} transition={{ delay: 0.2 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Database className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Data Retention</CardTitle>
            </div>
            <CardDescription>Control how long your financial data is stored</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="retention">Retention Period (days)</Label>
              <Input
                id="retention"
                type="number"
                value={retention}
                onChange={(e) => setRetention(e.target.value)}
                className="max-w-[120px]"
                min="30"
                max="365"
              />
              <p className="text-xs text-muted-foreground">
                Data older than this period will be automatically purged. Minimum: 30 days.
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Display Preferences */}
      <motion.div {...cardAnimation} transition={{ delay: 0.25 }}>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Eye className="size-4 text-muted-foreground" />
              <CardTitle className="text-base">Display Preferences</CardTitle>
            </div>
            <CardDescription>Customize how data is displayed in the dashboard</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Compact View</Label>
                <p className="text-xs text-muted-foreground">
                  Reduce spacing and show more data on screen
                </p>
              </div>
              <Switch
                checked={compactView}
                onCheckedChange={setCompactView}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Show Sparklines</Label>
                <p className="text-xs text-muted-foreground">
                  Display mini trend charts in KPI cards
                </p>
              </div>
              <Switch
                checked={showSparklines}
                onCheckedChange={setShowSparklines}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-sm">Currency</Label>
                <p className="text-xs text-muted-foreground">
                  Select the display currency for all financial figures
                </p>
              </div>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="rounded-md border border-input bg-background px-3 py-1.5 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Danger Zone */}
      <motion.div {...cardAnimation} transition={{ delay: 0.3 }}>
        <Card className="border-rose-200 dark:border-rose-800">
          <CardHeader>
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
              <AlertTriangle className="size-4" />
              <CardTitle className="text-base text-rose-600 dark:text-rose-400">
                Danger Zone
              </CardTitle>
            </div>
            <CardDescription>
              Irreversible actions that affect your data
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between p-4 rounded-lg bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800">
              <div>
                <h4 className="text-sm font-medium">Reset Demo Data</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Delete all existing data and re-seed with fresh demo data
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="gap-2"
                    disabled={resetting}
                  >
                    {resetting ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="size-3.5" />
                    )}
                    Reset
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This will permanently delete all your existing data (snapshots,
                      briefs, integrations) and replace it with fresh demo data. This
                      action cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleReset}
                      className="bg-rose-600 hover:bg-rose-700 text-white"
                    >
                      Yes, reset everything
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Save Button */}
      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          {saving ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Save className="size-3.5" />
          )}
          Save Changes
        </Button>
      </div>
    </motion.div>
  );
}
