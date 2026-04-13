"use client";

import { motion } from "framer-motion";
import { Plane, Sparkles, Loader2, Database } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSeedData } from "./hooks";
import { toast } from "sonner";
import { useState } from "react";

export function Onboarding() {
  const seedData = useSeedData();
  const [seeding, setSeeding] = useState(false);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedData.mutateAsync();
      toast.success("Demo data loaded! Your dashboard is ready.");
    } catch {
      toast.error("Failed to load demo data. Please try again.");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-emerald-50/30 dark:to-emerald-950/10 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <Card className="border-0 shadow-xl">
          <CardContent className="p-8 sm:p-10 text-center">
            {/* Logo */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="flex items-center justify-center size-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white mx-auto mb-6 shadow-lg shadow-emerald-200 dark:shadow-emerald-900/30"
            >
              <Plane className="size-8" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              <h1 className="text-2xl font-bold tracking-tight mb-2">
                Welcome to Runway Report
              </h1>
              <p className="text-muted-foreground text-sm mb-8 leading-relaxed">
                Your AI-powered Fractional CFO dashboard. Track MRR, runway,
                burn rate, and get weekly AI-generated financial briefs.
              </p>
            </motion.div>

            {/* Features Preview */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              className="space-y-3 mb-8 text-left"
            >
              {[
                { icon: "📊", title: "Financial KPIs", desc: "MRR, runway, burn rate at a glance" },
                { icon: "📈", title: "Trend Charts", desc: "12-week trends with projections" },
                { icon: "🤖", title: "AI Weekly Briefs", desc: "Natural language financial summaries" },
                { icon: "🔗", title: "Integrations", desc: "Stripe, Plaid, and Mercury connected" },
              ].map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.08, duration: 0.3 }}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <span className="text-lg">{feature.icon}</span>
                  <div>
                    <p className="text-sm font-medium">{feature.title}</p>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.4 }}
            >
              <Button
                onClick={handleSeed}
                disabled={seeding}
                size="lg"
                className="w-full gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-200 dark:shadow-emerald-900/30 h-12 text-base"
              >
                {seeding ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Loading Demo Data...
                  </>
                ) : (
                  <>
                    <Database className="size-4" />
                    Load Demo Data
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground mt-3">
                Start with sample data to explore the dashboard
              </p>
            </motion.div>
          </CardContent>
        </Card>

        {/* Branding */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.4 }}
          className="text-center text-xs text-muted-foreground mt-6"
        >
          Powered by{" "}
          <span className="font-semibold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
            Runway Report AI
          </span>
        </motion.p>
      </motion.div>
    </div>
  );
}
