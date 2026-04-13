"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { FinancialSnapshot } from "./hooks";

interface MrrBreakdownProps {
  snapshot: FinancialSnapshot | null;
}

const PLAN_COLORS = ["#059669", "#0d9488", "#0f766e"];
const PLAN_LABELS = ["Starter", "Pro", "Enterprise"];

export function MrrBreakdown({ snapshot }: MrrBreakdownProps) {
  if (!snapshot) return null;

  // Parse rawData to get MRR breakdown, or use defaults
  let breakdown: { starter: number; pro: number; enterprise: number } = {
    starter: Math.round(snapshot.mrr * 0.35),
    pro: Math.round(snapshot.mrr * 0.45),
    enterprise: Math.round(snapshot.mrr * 0.20),
  };

  try {
    const raw = JSON.parse(snapshot.rawData);
    if (raw?.stripe_summary?.mrr_breakdown) {
      breakdown = raw.stripe_summary.mrr_breakdown;
    }
  } catch {
    // Use defaults
  }

  const data = [
    { name: "Starter", value: breakdown.starter, color: PLAN_COLORS[0] },
    { name: "Pro", value: breakdown.pro, color: PLAN_COLORS[1] },
    { name: "Enterprise", value: breakdown.enterprise, color: PLAN_COLORS[2] },
  ];

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">MRR Breakdown</CardTitle>
        <CardDescription>Revenue by plan tier</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6">
          <div className="size-40 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={42}
                  outerRadius={68}
                  paddingAngle={3}
                  dataKey="value"
                  strokeWidth={0}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "MRR"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-3">
            {data.map((item) => {
              const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : "0";
              return (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <div
                        className="size-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <span className="text-xs">{pct}%</span>
                      <span className="font-mono text-xs">${(item.value / 1000).toFixed(1)}K</span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
