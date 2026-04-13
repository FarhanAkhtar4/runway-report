"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  FileText,
  ChevronDown,
  Sparkles,
  Send,
  Clock,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { useBriefs, useGenerateBrief, type WeeklyBrief } from "./hooks";
import { toast } from "sonner";

export function Briefs() {
  const { data: briefs, isLoading, error } = useBriefs();
  const generateBrief = useGenerateBrief();
  const [generating, setGenerating] = useState(false);
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const toggleItem = (id: string) => {
    setOpenItems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      await generateBrief.mutateAsync({ orgId: "demo" });
      toast.success("AI brief generated successfully!");
    } catch {
      toast.error("Failed to generate brief. Please try again.");
    } finally {
      setGenerating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-32 mb-2" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-9 w-40" />
        </div>
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="size-8 rounded-lg" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                  <Skeleton className="h-5 w-14 rounded-full" />
                </div>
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
        <h3 className="text-lg font-semibold mb-2">Failed to load briefs</h3>
        <p className="text-muted-foreground text-sm">{error.message}</p>
      </div>
    );
  }

  const sortedBriefs = briefs
    ? [...briefs].sort(
        (a, b) => {
          const dateA = a.snapshot?.date || a.createdAt;
          const dateB = b.snapshot?.date || b.createdAt;
          return new Date(dateB).getTime() - new Date(dateA).getTime();
        }
      )
    : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Weekly Briefs</h1>
          <p className="text-muted-foreground text-sm mt-1">
            AI-generated financial summaries delivered weekly
          </p>
        </div>
        <Button
          onClick={handleGenerate}
          disabled={generating}
          className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          {generating ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="size-3.5" />
              Generate New Brief
            </>
          )}
        </Button>
      </div>

      {sortedBriefs.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="flex items-center justify-center size-12 rounded-full bg-muted mx-auto mb-4">
              <FileText className="size-5 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No briefs yet</h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
              Generate your first AI brief to get a weekly summary of your
              financial performance.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3 max-h-[calc(100vh-220px)] overflow-y-auto custom-scrollbar pr-1">
          <AnimatePresence>
            {sortedBriefs.map((brief: WeeklyBrief, index: number) => (
              <motion.div
                key={brief.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ delay: index * 0.05 }}
              >
                <Collapsible
                  open={openItems.has(brief.id)}
                  onOpenChange={() => toggleItem(brief.id)}
                >
                  <Card className="overflow-hidden transition-shadow hover:shadow-md">
                    <CollapsibleTrigger asChild>
                      <CardHeader className="cursor-pointer p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center size-9 rounded-lg bg-emerald-100 dark:bg-emerald-900/50">
                              <Sparkles className="size-4 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div>
                              <CardTitle className="text-sm">
                                Weekly Financial Brief
                              </CardTitle>
                              <CardDescription className="text-xs">
                                {format(parseISO(brief.snapshot?.date || brief.createdAt), "MMMM d, yyyy")}
                              </CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                brief.status === "sent" ? "default" : "secondary"
                              }
                              className={
                                brief.status === "sent"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border-0"
                                  : ""
                              }
                            >
                              {brief.status === "sent" ? (
                                <Send className="size-3 mr-1" />
                              ) : (
                                <Clock className="size-3 mr-1" />
                              )}
                              {brief.status === "sent" ? "Sent" : "Draft"}
                            </Badge>
                            <ChevronDown
                              className={`size-4 text-muted-foreground transition-transform duration-200 ${
                                openItems.has(brief.id) ? "rotate-180" : ""
                              }`}
                            />
                          </div>
                        </div>
                      </CardHeader>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="px-4 pb-4 pt-0">
                        <div className="border-t pt-4">
                          <div className="prose prose-sm dark:prose-invert max-w-none">
                            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
                              {brief.aiGeneratedSummary || "No summary available."}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
