"use client";

import { motion } from "framer-motion";
import type { FinancialSnapshot } from "./hooks";

interface SparklineProps {
  snapshots: FinancialSnapshot[];
  dataKey: "mrr" | "activeSubscriptions" | "cashBalance" | "burnRateCalculated" | "runwayMonths";
  color?: string;
  width?: number;
  height?: number;
}

export function Sparkline({
  snapshots,
  dataKey,
  color = "#059669",
  width = 80,
  height = 28,
}: SparklineProps) {
  const data = snapshots
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-8)
    .map((s) => s[dataKey]);

  if (data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data.map((value, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  });

  const pathD = `M ${points.map((p) => p).join(" L ")}`;

  // Area fill path
  const areaD = `${pathD} L ${width},${height} L 0,${height} Z`;

  // Determine if trend is positive (for inverted metrics like burn rate)
  const isPositiveTrend = dataKey === "burnRateCalculated"
    ? data[data.length - 1] < data[0] // Lower burn is better
    : data[data.length - 1] > data[0]; // Higher everything else is better

  const strokeColor = isPositiveTrend ? color : "#e11d48";
  const fillColor = isPositiveTrend ? `${color}20` : "#e11d4820";

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible"
    >
      <motion.path
        d={areaD}
        fill={fillColor}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.3 }}
      />
      <motion.path
        d={pathD}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
      />
      {/* End dot */}
      <motion.circle
        cx={points[points.length - 1]?.split(",")[0]}
        cy={points[points.length - 1]?.split(",")[1]}
        r="2"
        fill={strokeColor}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 1, duration: 0.2 }}
      />
    </svg>
  );
}
