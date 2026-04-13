"use client";

import { motion } from "framer-motion";
import { Plane, Sparkles, Loader2, Database } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useSeedData } from "./hooks";
import { toast } from "sonner";
import { useState } from "react";

const floatingIcons = [
  { icon: "📊", delay: 0, x: "10%", y: "15%", duration: 6 },
  { icon: "💰", delay: 1, x: "85%", y: "10%", duration: 7 },
  { icon: "📈", delay: 2, x: "75%", y: "80%", duration: 5 },
  { icon: "🏦", delay: 0.5, x: "15%", y: "75%", duration: 8 },
  { icon: "🚀", delay: 1.5, x: "50%", y: "5%", duration: 6 },
  { icon: "💡", delay: 2.5, x: "90%", y: "45%", duration: 7 },
  { icon: "⚡", delay: 0.8, x: "5%", y: "45%", duration: 5.5 },
  { icon: "🎯", delay: 1.8, x: "60%", y: "90%", duration: 6.5 },
];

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
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-background via-emerald-50/20 to-teal-50/30 dark:via-emerald-950/5 dark:to-teal-950/10 p-4">
      {/* Animated floating background elements */}
      {floatingIcons.map((item, i) => (
        <motion.div
          key={i}
          className="absolute text-2xl opacity-10 dark:opacity-5 pointer-events-none select-none"
          style={{ left: item.x, top: item.y }}
          animate={{
            y: [0, -20, 0],
            rotate: [0, 5, -5, 0],
          }}
          transition={{
            duration: item.duration,
            delay: item.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {item.icon}
        </motion.div>
      ))}

      {/* Radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-emerald-200/20 via-transparent to-transparent dark:from-emerald-900/10" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md relative z-10"
      >
        <Card className="border-0 shadow-2xl shadow-emerald-200/30 dark:shadow-emerald-900/20 backdrop-blur-sm">
          <CardContent className="p-8 sm:p-10 text-center">
            {/* Logo with glow */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="relative mx-auto mb-6"
            >
              <div className="absolute inset-0 bg-emerald-400/20 rounded-2xl blur-xl" />
              <div className="relative flex items-center justify-center size-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white mx-auto shadow-lg shadow-emerald-300/40 dark:shadow-emerald-800/30">
                <Plane className="size-8" />
              </div>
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
                { icon: "🏥", title: "Health Score", desc: "Automated financial health grading" },
                { icon: "🔔", title: "Smart Alerts", desc: "Proactive warnings for critical thresholds" },
                { icon: "🔗", title: "Integrations", desc: "Stripe, Plaid, and Mercury connected" },
              ].map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.06, duration: 0.3 }}
                  className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-muted/50 transition-colors group"
                >
                  <span className="text-lg group-hover:scale-110 transition-transform">{feature.icon}</span>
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
              transition={{ delay: 0.8, duration: 0.4 }}
            >
              <Button
                onClick={handleSeed}
                disabled={seeding}
                size="lg"
                className="w-full gap-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-lg shadow-emerald-200/40 dark:shadow-emerald-900/30 h-12 text-base relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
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
          transition={{ delay: 1, duration: 0.4 }}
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
