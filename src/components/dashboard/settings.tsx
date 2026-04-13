"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  Bell,
  Database,
  Trash2,
  AlertTriangle,
  Save,
  Loader2,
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
import { useSeedData, useDashboard } from "./hooks";
import { toast } from "sonner";

export function Settings() {
  const { data } = useDashboard();
  const seedData = useSeedData();
  const [orgName, setOrgName] = useState(data?.organization?.name || "");
  const [notifications, setNotifications] = useState({
    weeklyBrief: true,
    runwayAlerts: true,
    syncComplete: false,
  });
  const [retention, setRetention] = useState("90");
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    // Simulate save delay
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    toast.success("Settings saved successfully");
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

      {/* Notifications */}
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

      {/* Data Retention */}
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

      {/* Danger Zone */}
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
