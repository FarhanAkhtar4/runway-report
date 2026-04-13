"use client";

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  FileText,
  ChevronDown,
  Sparkles,
  Send,
  Clock,
  Loader2,
  Copy,
  Check,
  DollarSign,
  Clock4,
  TrendingUp,
  TrendingDown,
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

// Simple markdown renderer (no external packages)
function renderMarkdown(text: string): string {
  if (!text) return "";

  let html = text;

  // Escape HTML to prevent XSS
  html = html
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Bold: **text** → <strong>text</strong>
  html = html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");

  // Italic: *text* → <em>text</em> (but not inside strong tags)
  html = html.replace(/(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g, "<em>$1</em>");

  // Highlight dollar amounts: $XX,XXX or $X,XXX.XX
  html = html.replace(
    /\$[\d,]+(?:\.\d{2})?/g,
    '<span class="inline-block rounded bg-emerald-100 dark:bg-emerald-900/40 px-1 py-0.5 text-emerald-700 dark:text-emerald-300 font-medium text-xs">$&</span>'
  );

  // Highlight positive percentages: +X.X%
  html = html.replace(
    /\+(\d+\.?\d*)%/g,
    '<span class="inline-flex items-center gap-0.5 text-green-600 dark:text-green-400 font-semibold">+$1%&nbsp;<svg class="inline size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 17l5-5 5 5M7 7l5 5 5-5"/></svg></span>'
  );

  // Highlight negative percentages: -X.F%
  html = html.replace(
    /-(\d+\.?\d*)%/g,
    '<span class="inline-flex items-center gap-0.5 text-red-600 dark:text-red-400 font-semibold">-$1%&nbsp;<svg class="inline size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M7 7l5 5 5-5M7 17l5-5 5 5"/></svg></span>'
  );

  // Process lines for lists and paragraphs
  const lines = html.split("\n");
  const result: string[] = [];
  let inList = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // List item: - item or • item
    if (line.startsWith("- ") || line.startsWith("• ")) {
      if (!inList) {
        result.push('<ul class="list-disc pl-5 space-y-1 my-1">');
        inList = true;
      }
      const content = line.replace(/^[-•]\s+/, "");
      result.push(`<li class="text-sm text-muted-foreground leading-relaxed">${content}</li>`);
    } else {
      if (inList) {
        result.push("</ul>");
        inList = false;
      }
      // Empty line = paragraph break
      if (line === "") {
        result.push('<div class="h-2"></div>');
      } else {
        result.push(`<p class="text-sm text-muted-foreground leading-relaxed">${line}</p>`);
      }
    }
  }

  if (inList) {
    result.push("</ul>");
  }

  return result.join("");
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function Briefs() {
  const { data: briefs, isLoading, error } = useBriefs();
  const generateBrief = useGenerateBrief();
  const [generating, setGenerating] = useState(false);
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  const handleCopy = useCallback(async (brief: WeeklyBrief, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(brief.aiGeneratedSummary || "");
      setCopiedId(brief.id);
      toast.success("Brief copied to clipboard");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      toast.error("Failed to copy brief");
    }
  }, []);

  const handleSendBrief = useCallback((brief: WeeklyBrief, e: React.MouseEvent) => {
    e.stopPropagation();
    toast.success("Brief sent!");
  }, []);

  const sortedBriefs = useMemo(() =>
    briefs
      ? [...briefs].sort((a, b) => {
          const dateA = a.snapshot?.date || a.createdAt;
          const dateB = b.snapshot?.date || b.createdAt;
          return new Date(dateB).getTime() - new Date(dateA).getTime();
        })
      : [],
    [briefs]
  );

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

      {/* Brief stats summary */}
      {sortedBriefs.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-lg border bg-card p-3 text-center">
            <p className="text-xl font-bold text-foreground">{sortedBriefs.length}</p>
            <p className="text-xs text-muted-foreground">Total Briefs</p>
          </div>
          <div className="rounded-lg border bg-emerald-50/50 dark:bg-emerald-950/20 p-3 text-center">
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {sortedBriefs.filter((b) => b.status === "sent").length}
            </p>
            <p className="text-xs text-muted-foreground">Sent</p>
          </div>
          <div className="rounded-lg border bg-amber-50/50 dark:bg-amber-950/20 p-3 text-center">
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400">
              {sortedBriefs.filter((b) => b.status === "draft").length}
            </p>
            <p className="text-xs text-muted-foreground">Drafts</p>
          </div>
        </div>
      )}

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
            {sortedBriefs.map((brief: WeeklyBrief, index: number) => {
              const renderedContent = renderMarkdown(brief.aiGeneratedSummary || "No summary available.");
              const isOpen = openItems.has(brief.id);
              const isCopied = copiedId === brief.id;
              const isDraft = brief.status !== "sent";

              return (
                <motion.div
                  key={brief.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Collapsible
                    open={isOpen}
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
                              {/* Copy Brief button */}
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 gap-1 text-xs text-muted-foreground hover:text-foreground"
                                onClick={(e) => handleCopy(brief, e)}
                              >
                                {isCopied ? (
                                  <Check className="size-3 text-emerald-500" />
                                ) : (
                                  <Copy className="size-3" />
                                )}
                                {isCopied ? "Copied" : "Copy"}
                              </Button>

                              {/* Send Brief button (Draft only) */}
                              {isDraft && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 gap-1 text-xs text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
                                  onClick={(e) => handleSendBrief(brief, e)}
                                >
                                  <Send className="size-3" />
                                  Send
                                </Button>
                              )}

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
                                  isOpen ? "rotate-180" : ""
                                }`}
                              />
                            </div>
                          </div>
                        </CardHeader>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <CardContent className="px-4 pb-4 pt-0">
                          <div className="border-t pt-4">
                            {/* Metadata header with MRR and Runway */}
                            <div className="flex items-center gap-4 mb-4">
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <DollarSign className="size-3.5 text-emerald-500" />
                                <span className="font-medium text-foreground">{formatCurrency(brief.snapshot?.mrr || 0)}</span>
                                <span>MRR</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Clock4 className="size-3.5 text-emerald-500" />
                                <span className="font-medium text-foreground">{brief.snapshot?.runwayMonths || 0} mo</span>
                                <span>Runway</span>
                              </div>
                            </div>

                            {/* Rendered markdown content with left emerald border accent */}
                            <div className="border-l-2 border-emerald-400 dark:border-emerald-600 pl-4 space-y-1">
                              <div
                                className="prose-sm max-w-none"
                                dangerouslySetInnerHTML={{ __html: renderedContent }}
                              />
                            </div>
                          </div>
                        </CardContent>
                      </CollapsibleContent>
                    </Card>
                  </Collapsible>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </motion.div>
  );
}
