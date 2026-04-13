"use client";

import { useState } from "react";
import { DashboardLayout, type TabId } from "@/components/dashboard/layout";
import { Overview } from "@/components/dashboard/overview";
import { Financials } from "@/components/dashboard/financials";
import { Briefs } from "@/components/dashboard/briefs";
import { Integrations } from "@/components/dashboard/integrations";
import { Settings } from "@/components/dashboard/settings";
import { Onboarding } from "@/components/dashboard/onboarding";
import { useDashboard } from "@/components/dashboard/hooks";

function DashboardContent({ orgName }: { orgName: string }) {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");

  return (
    <DashboardLayout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      orgName={orgName}
    >
      {activeTab === "dashboard" && <Overview />}
      {activeTab === "financials" && <Financials />}
      {activeTab === "briefs" && <Briefs />}
      {activeTab === "integrations" && <Integrations />}
      {activeTab === "settings" && <Settings />}
    </DashboardLayout>
  );
}

export default function Home() {
  const { data, isLoading, isError } = useDashboard();

  // If loading, show a minimal loader
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center justify-center size-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white animate-pulse">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6"
            >
              <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
            </svg>
          </div>
          <div className="flex items-center gap-2">
            <div className="size-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.3s]" />
            <div className="size-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:-0.15s]" />
            <div className="size-1.5 rounded-full bg-emerald-500 animate-bounce" />
          </div>
        </div>
      </div>
    );
  }

  // If there's no data (first time or error), show onboarding
  if (isError || !data || !data.organization) {
    return <Onboarding />;
  }

  return <DashboardContent orgName={data.organization.name} />;
}
