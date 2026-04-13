"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type PeriodValue = "4W" | "8W" | "12W" | "All";

interface PeriodSelectorProps {
  value: PeriodValue;
  onChange: (value: PeriodValue) => void;
}

const periods: { label: string; value: PeriodValue }[] = [
  { label: "4W", value: "4W" },
  { label: "8W", value: "8W" },
  { label: "12W", value: "12W" },
  { label: "All", value: "All" },
];

export function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  return (
    <div className="inline-flex items-center rounded-lg border bg-muted/50 p-0.5 gap-0.5">
      {periods.map((period) => {
        const isActive = value === period.value;
        return (
          <Button
            key={period.value}
            variant="ghost"
            size="sm"
            onClick={() => onChange(period.value)}
            className={cn(
              "relative h-7 px-3 text-xs font-medium rounded-md transition-colors",
              isActive
                ? "bg-emerald-600 text-white shadow-sm hover:bg-emerald-600 hover:text-white"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            {isActive && (
              <motion.div
                layoutId="period-selector-active"
                className="absolute inset-0 bg-emerald-600 rounded-md"
                transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
              />
            )}
            <span className="relative z-10">{period.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
