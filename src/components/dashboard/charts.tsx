"use client";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import type { FinancialSnapshot } from "./hooks";
import { format, parseISO } from "date-fns";

interface MrrTrendChartProps {
  snapshots: FinancialSnapshot[];
}

export function MrrTrendChart({ snapshots }: MrrTrendChartProps) {
  const data = snapshots
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-12)
    .map((s) => ({
      date: format(parseISO(s.date), "MMM d"),
      mrr: Math.round(s.mrr),
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">MRR Trend</CardTitle>
        <CardDescription>Weekly recurring revenue over the last 12 weeks</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <defs>
                <linearGradient id="mrrGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                className="text-muted-foreground"
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                className="text-muted-foreground"
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`}
              />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  fontSize: "12px",
                }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, "MRR"]}
              />
              <Area
                type="monotone"
                dataKey="mrr"
                stroke="#059669"
                strokeWidth={2}
                fill="url(#mrrGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

interface SubscriptionActivityChartProps {
  snapshots: FinancialSnapshot[];
}

export function SubscriptionActivityChart({ snapshots }: SubscriptionActivityChartProps) {
  const data = snapshots
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-12)
    .map((s) => ({
      date: format(parseISO(s.date), "MMM d"),
      newTrials: s.newTrials,
      churned: s.churnedSubscriptions,
    }));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Subscription Activity</CardTitle>
        <CardDescription>New trials vs churned subscriptions per week</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  fontSize: "12px",
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: "12px" }}
              />
              <Bar
                dataKey="newTrials"
                name="New Trials"
                fill="#059669"
                radius={[4, 4, 0, 0]}
                barSize={20}
              />
              <Bar
                dataKey="churned"
                name="Churned"
                fill="#e11d48"
                radius={[4, 4, 0, 0]}
                barSize={20}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

interface RunwayForecastChartProps {
  snapshots: FinancialSnapshot[];
}

export function RunwayForecastChart({ snapshots }: RunwayForecastChartProps) {
  const sorted = snapshots
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));

  const lastSnap = sorted[sorted.length - 1];
  if (!lastSnap) return null;

  // Project runway forward based on latest burn rate and cash
  const projectionData = sorted.slice(-12).map((s) => ({
    date: format(parseISO(s.date), "MMM d"),
    runway: Number(s.runwayMonths.toFixed(1)),
    cash: Math.round(s.cashBalance),
    burn: Math.round(s.burnRateCalculated),
  }));

  // Add 4 weeks of projection
  const lastDate = parseISO(lastSnap.date);
  for (let i = 1; i <= 4; i++) {
    const projectedDate = new Date(lastDate);
    projectedDate.setDate(projectedDate.getDate() + i * 7);
    const projectedRunway = Math.max(
      0,
      lastSnap.runwayMonths - (lastSnap.burnRateCalculated > 0 ? 0.23 * i : 0)
    );
    projectionData.push({
      date: format(projectedDate, "MMM d"),
      runway: Number(projectedRunway.toFixed(1)),
      cash: Math.round(lastSnap.cashBalance - lastSnap.burnRateCalculated * (i / 4)),
      burn: Math.round(lastSnap.burnRateCalculated),
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Runway Forecast</CardTitle>
        <CardDescription>
          Projected runway over time — last 12 weeks + 4 week projection
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={projectionData} margin={{ top: 5, right: 10, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}mo`}
              />
              <RechartsTooltip
                contentStyle={{
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                  fontSize: "12px",
                }}
                formatter={(value: number, name: string) => [
                  name === "runway" ? `${value} months` : `$${value.toLocaleString()}`,
                  name === "runway" ? "Runway" : name,
                ]}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line
                type="monotone"
                dataKey="runway"
                name="Runway"
                stroke="#059669"
                strokeWidth={2}
                dot={{ r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}

export function ChartSkeleton() {
  return (
    <Card>
      <CardHeader>
        <div className="h-4 w-32 bg-accent rounded animate-pulse" />
        <div className="h-3 w-48 bg-accent rounded animate-pulse" />
      </CardHeader>
      <CardContent>
        <div className="h-64 bg-accent/50 rounded animate-pulse" />
      </CardContent>
    </Card>
  );
}
