"use client";

import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  CreditCard,
  Landmark,
  Building2,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useIntegrations, useWeeklySync, type Integration } from "./hooks";
import { toast } from "sonner";
import { useState } from "react";

const providerConfig: Record<string, {
  name: string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  description: string;
}> = {
  stripe: {
    name: "Stripe",
    icon: <CreditCard className="size-5" />,
    color: "text-violet-600 dark:text-violet-400",
    bgColor: "bg-violet-100 dark:bg-violet-900/30",
    description: "Payment processing and subscription management",
  },
  plaid: {
    name: "Plaid",
    icon: <Landmark className="size-5" />,
    color: "text-emerald-600 dark:text-emerald-400",
    bgColor: "bg-emerald-100 dark:bg-emerald-900/30",
    description: "Bank account connections and cash balance tracking",
  },
  mercury: {
    name: "Mercury",
    icon: <Building2 className="size-5" />,
    color: "text-slate-600 dark:text-slate-400",
    bgColor: "bg-slate-100 dark:bg-slate-800/50",
    description: "Business banking and cash management",
  },
};

function getStatusBadge(status: string) {
  switch (status) {
    case "active":
      return (
        <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border-0 gap-1">
          <CheckCircle2 className="size-3" />
          Connected
        </Badge>
      );
    case "error":
      return (
        <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 border-0 gap-1">
          <AlertCircle className="size-3" />
          Error
        </Badge>
      );
    case "disconnected":
      return (
        <Badge className="bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-300 border-0 gap-1">
          <XCircle className="size-3" />
          Disconnected
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

export function Integrations() {
  const { data: integrations, isLoading, error, refetch } = useIntegrations();
  const weeklySync = useWeeklySync();
  const [syncingId, setSyncingId] = useState<string | null>(null);

  const handleSync = async (integration: Integration) => {
    setSyncingId(integration.id);
    try {
      await weeklySync.mutateAsync({ orgId: integration.orgId });
      toast.success(`${providerConfig[integration.provider]?.name || integration.provider} synced successfully`);
      refetch();
    } catch {
      toast.error("Sync failed. Please try again.");
    } finally {
      setSyncingId(null);
    }
  };

  const handleConnectStripe = () => {
    toast.info("Stripe OAuth flow would be initiated here. This is a demo.");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-32 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center gap-3 mb-4">
                  <Skeleton className="size-10 rounded-lg" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-32" />
                  </div>
                </div>
                <Skeleton className="h-9 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <h3 className="text-lg font-semibold mb-2">Failed to load integrations</h3>
        <p className="text-muted-foreground text-sm">{error.message}</p>
      </div>
    );
  }

  const connectedProviders = new Set(integrations?.map((i) => i.provider) || []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Integrations</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Connect your financial services to sync data automatically
          </p>
        </div>
        {integrations && integrations.length > 0 && (
          <Badge variant="outline" className="gap-1.5">
            <CheckCircle2 className="size-3 text-emerald-500" />
            {integrations.length} connected
          </Badge>
        )}
      </div>

      {/* Integration status summary */}
      {integrations && integrations.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border bg-emerald-50/50 dark:bg-emerald-950/20 p-3 text-center">
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {integrations.filter((i) => i.status === "active").length}
            </p>
            <p className="text-xs text-muted-foreground">Active</p>
          </div>
          <div className="rounded-lg border bg-amber-50/50 dark:bg-amber-950/20 p-3 text-center">
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {integrations.filter((i) => i.status === "error").length}
            </p>
            <p className="text-xs text-muted-foreground">Errors</p>
          </div>
          <div className="rounded-lg border bg-rose-50/50 dark:bg-rose-950/20 p-3 text-center">
            <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">
              {3 - integrations.length}
            </p>
            <p className="text-xs text-muted-foreground">Not Connected</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Connected Integrations */}
        {integrations?.map((integration: Integration) => {
          const config = providerConfig[integration.provider];
          if (!config) return null;

          return (
            <motion.div
              key={integration.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="overflow-hidden transition-shadow hover:shadow-md">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex items-center justify-center size-10 rounded-lg ${config.bgColor} ${config.color}`}
                      >
                        {config.icon}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm">{config.name}</h3>
                        <p className="text-xs text-muted-foreground">
                          {config.description}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Connection details */}
                  <div className="mb-4 p-2.5 rounded-lg bg-muted/50 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Status</span>
                      {getStatusBadge(integration.status)}
                    </div>
                    {integration.lastSyncedAt && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">Last synced</span>
                        <span className="text-foreground font-medium">
                          {format(parseISO(integration.lastSyncedAt), "MMM d, h:mm a")}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">Account</span>
                      <span className="text-foreground font-mono text-[11px]">
                        ••••{integration.encryptedAccessToken.slice(-4)}
                      </span>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full gap-2"
                    onClick={() => handleSync(integration)}
                    disabled={syncingId === integration.id}
                  >
                    {syncingId === integration.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <RefreshCw className="size-3.5" />
                    )}
                    Sync Now
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}

        {/* Disconnected Providers */}
        {Object.entries(providerConfig)
          .filter(([provider]) => !connectedProviders.has(provider))
          .map(([provider, config]) => (
            <motion.div
              key={provider}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <Card className="overflow-hidden border-dashed">
                <CardContent className="p-6">
                  <div className="flex items-start gap-3 mb-4">
                    <div
                      className={`flex items-center justify-center size-10 rounded-lg ${config.bgColor} ${config.color} opacity-50`}
                    >
                      {config.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{config.name}</h3>
                      <p className="text-xs text-muted-foreground">
                        {config.description}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <Badge variant="outline" className="gap-1 text-muted-foreground">
                      <XCircle className="size-3" />
                      Not Connected
                    </Badge>
                  </div>

                  <Button
                    size="sm"
                    className="w-full gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={handleConnectStripe}
                  >
                    <ExternalLink className="size-3.5" />
                    Connect {config.name}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
      </div>
    </motion.div>
  );
}
