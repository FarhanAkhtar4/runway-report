"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

// Types matching the Prisma schema
export interface Organization {
  id: string;
  name: string;
  stripeCustomerId: string | null;
  createdAt: string;
}

export interface Integration {
  id: string;
  orgId: string;
  provider: string;
  encryptedAccessToken: string;
  metadata: string;
  status: string;
  lastSyncedAt: string | null;
}

export interface FinancialSnapshot {
  id: string;
  orgId: string;
  date: string;
  mrr: number;
  activeSubscriptions: number;
  churnedSubscriptions: number;
  newTrials: number;
  cashBalance: number;
  burnRateCalculated: number;
  runwayMonths: number;
  rawData: string;
}

export interface BriefSnapshot {
  date: string;
  mrr: number;
  runwayMonths: number;
}

export interface WeeklyBrief {
  id: string;
  orgId: string;
  snapshotId: string;
  aiGeneratedSummary: string;
  status: string;
  sentAt: string | null;
  createdAt: string;
  snapshot: BriefSnapshot;
}

export interface DashboardData {
  organization: Organization;
  latestSnapshot: FinancialSnapshot | null;
  previousSnapshot: FinancialSnapshot | null;
  mrrTrend: number | null;
  subscriptionTrend: number | null;
  recentSnapshots: FinancialSnapshot[];
  latestBrief: WeeklyBrief | null;
}

const DEFAULT_ORG_ID = "demo";

async function fetchApi<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error(error.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export function useDashboard(orgId: string = DEFAULT_ORG_ID) {
  return useQuery<DashboardData>({
    queryKey: ["dashboard", orgId],
    queryFn: () => fetchApi(`/api/dashboard?orgId=${orgId}`),
  });
}

export function useSnapshots(orgId: string = DEFAULT_ORG_ID) {
  return useQuery<FinancialSnapshot[]>({
    queryKey: ["snapshots", orgId],
    queryFn: async () => {
      const data = await fetchApi<{ snapshots: FinancialSnapshot[] }>(`/api/snapshots?orgId=${orgId}`);
      return data.snapshots;
    },
  });
}

export function useBriefs(orgId: string = DEFAULT_ORG_ID) {
  return useQuery<WeeklyBrief[]>({
    queryKey: ["briefs", orgId],
    queryFn: async () => {
      const data = await fetchApi<{ briefs: WeeklyBrief[] }>(`/api/briefs?orgId=${orgId}`);
      return data.briefs;
    },
  });
}

export function useIntegrations(orgId: string = DEFAULT_ORG_ID) {
  return useQuery<Integration[]>({
    queryKey: ["integrations", orgId],
    queryFn: async () => {
      const data = await fetchApi<{ integrations: Integration[] }>(`/api/integrations?orgId=${orgId}`);
      return data.integrations;
    },
  });
}

export function useGenerateBrief() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orgId }: { orgId: string }) => {
      const res = await fetch("/api/ai/generate-brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId }),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: "Failed to generate brief" }));
        throw new Error(error.error || "Failed to generate brief");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["briefs"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useSeedData() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/seed");
      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: "Failed to seed data" }));
        throw new Error(error.error || "Failed to seed data");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["snapshots"] });
      queryClient.invalidateQueries({ queryKey: ["briefs"] });
      queryClient.invalidateQueries({ queryKey: ["integrations"] });
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });
}

export function useWeeklySync() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orgId }: { orgId: string }) => {
      const res = await fetch("/api/cron/weekly-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId }),
      });
      if (!res.ok) {
        const error = await res.json().catch(() => ({ error: "Sync failed" }));
        throw new Error(error.error || "Sync failed");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["snapshots"] });
      queryClient.invalidateQueries({ queryKey: ["briefs"] });
      queryClient.invalidateQueries({ queryKey: ["integrations"] });
    },
  });
}

export interface SettingsData {
  id: string;
  orgId: string;
  orgName: string;
  weeklyBrief: boolean;
  runwayAlerts: boolean;
  syncComplete: boolean;
  syncFrequency: string;
  compactView: boolean;
  showSparklines: boolean;
  currency: string;
  retentionDays: number;
  createdAt: string;
  updatedAt: string;
}

export function useSettings(orgId: string = DEFAULT_ORG_ID) {
  return useQuery<SettingsData | null>({
    queryKey: ["settings", orgId],
    queryFn: async () => {
      const res = await fetch(`/api/settings?orgId=${orgId}`);
      if (!res.ok) throw new Error("Failed to fetch settings");
      const data = await res.json();
      return data.settings;
    },
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates: Record<string, unknown>) => {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orgId: "demo", ...updates }),
      });
      if (!res.ok) throw new Error("Failed to update settings");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });
}
