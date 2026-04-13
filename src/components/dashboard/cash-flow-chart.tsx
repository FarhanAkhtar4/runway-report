"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { FinancialSnapshot } from "./hooks";

interface CashFlowChartProps {
  snapshots: FinancialSnapshot[];
}

export function CashFlowChart({ snapshots }: CashFlowChartProps) {
  const data = snapshots
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-8)
    .map((s) => {
      // Cash flow = inflow - outflow
      // Inflow ≈ MRR * 0.95 (collection rate)
      // Outflow = burn rate
      const inflow = Math.round(s.mrr * 0.95);
      const outflow = Math.round(s.burnRateCalculated);
      const net = inflow - outflow;
      return {
        week: `W${snapshots.indexOf(s) + 1}`,
        inflow,
        outflow: -outflow, // negative for waterfall
        net,
        date: s.date,
      };
    });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Cash Flow Waterfall</CardTitle>
        <CardDescription>Weekly inflow vs outflow — net cash position</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${(Math.abs(v) / 1000).toFixed(0)}K`}
              />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => {
                  const label = name === "inflow" ? "Inflow" : "Outflow";
                  return [`$${Math.abs(value).toLocaleString()}`, label];
                }}
              />
              <ReferenceLine y={0} stroke="var(--border)" />
              <Bar dataKey="inflow" name="inflow" radius={[4, 4, 0, 0]} barSize={24}>
                {data.map((entry, index) => (
                  <Cell key={`inflow-${index}`} fill="#059669" />
                ))}
              </Bar>
              <Bar dataKey="outflow" name="outflow" radius={[0, 0, 4, 4]} barSize={24}>
                {data.map((entry, index) => (
                  <Cell key={`outflow-${index}`} fill="#e11d48" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
