import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState, useEffect, useRef } from "react";
import {
  Send,
  Sparkles,
  Bot,
  User,
  CheckCheck,
  XCircle,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ExpenseDraftCard } from "@/components/assistant/ExpenseDraftCard";
import { postChat, createExpense } from "@/api/client";
import {
  type ChatMessage,
  type PendingExpenseDraft,
  cancelEligibleDrafts,
  executeBatchDraftSave,
  executeLockedDraftSave,
  mapChatResponseToDrafts,
  summarizeDraftBatch,
} from "@/lib/expenseDrafts";
import { toast } from "sonner";

interface AssistantSearch {
  prompt?: string;
}

export const Route = createFileRoute("/assistant")({
  validateSearch: (search: Record<string, unknown>): AssistantSearch => ({
    prompt: typeof search.prompt === "string" ? search.prompt : undefined,
  }),
  head: () => ({
    meta: [
      { title: "AI Assistant — BudgetBuddy" },
      {
        name: "description",
        content: "Chat with Buddy to extract, review, edit, and confirm your expenses.",
      },
    ],
  }),
  component: AssistantPage,
});

const EXAMPLE_PROMPTS = [
  "Yesterday I spent ₹200 on pizza, ₹150 on coffee, and ₹500 on groceries",
  "Spent 250 on pizza",
  "Spent 100 on coffee",
  "Paid 1,500 electricity bill",
];

function AssistantPage() {
  const search = Route.useSearch();
  const queryClient = useQueryClient();
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [batchBusyMessageIds, setBatchBusyMessageIds] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "buddy",
      text: "Hi Ananya! I'm Buddy, your personal finance copilot. Describe one or more expenses naturally and I'll prepare editable previews for you to review and confirm before saving.",
      timestamp: "Today",
    },
  ]);

  // Synchronous locks to prevent duplicate POST /expenses calls from rapid clicks
  const inFlightDraftIdsRef = useRef<Set<string>>(new Set());
  const inFlightBatchMsgsRef = useRef<Set<string>>(new Set());
  const messagesRef = useRef<ChatMessage[]>(messages);
  messagesRef.current = messages;

  // Read transferred text safely from sessionStorage (or URL fallback with instant URL cleanup)
  useEffect(() => {
    let transferred = "";
    try {
      transferred =
        sessionStorage.getItem("buddy_draft_prompt") ||
        sessionStorage.getItem("buddy_initial_prompt") ||
        "";
      if (transferred) {
        sessionStorage.removeItem("buddy_draft_prompt");
        sessionStorage.removeItem("buddy_initial_prompt");
      }
    } catch {
      // ignore storage errors
    }

    if (!transferred && search.prompt) {
      transferred = search.prompt;
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch {
        // ignore
      }
    }

    if (transferred) {
      setInput(transferred);
    }
  }, [search.prompt]);

  const invalidateDashboardQueries = () => {
    queryClient.invalidateQueries({ queryKey: ["summary"] });
    queryClient.invalidateQueries({ queryKey: ["category-breakdown"] });
    queryClient.invalidateQueries({ queryKey: ["expenses"] });
  };

  const patchDraft = (
    messageId: string,
    draftId: string,
    fields: Partial<PendingExpenseDraft>
  ) => {
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== messageId || !msg.draftExpenses) return msg;
        return {
          ...msg,
          draftExpenses: msg.draftExpenses.map((draft) =>
            draft.id === draftId ? { ...draft, ...fields } : draft
          ),
        };
      })
    );
  };

  const handleConfirmSingle = async (messageId: string, draftId: string) => {
    const targetMsg = messagesRef.current.find((m) => m.id === messageId);
    const targetDraft = targetMsg?.draftExpenses?.find((d) => d.id === draftId);
    if (!targetDraft) return;

    const result = await executeLockedDraftSave({
      draft: targetDraft,
      inFlightIds: inFlightDraftIdsRef.current,
      saveFn: createExpense,
      patchDraft: (id, fields) => patchDraft(messageId, id, fields),
    });

    if (result.outcome === "saved") {
      invalidateDashboardQueries();
      toast.success("Expense saved to your budget!");
    } else if (result.outcome === "failed" && result.error) {
      toast.error(result.error);
    }
  };

  const handleCancelSingle = (messageId: string, draftId: string) => {
    if (inFlightDraftIdsRef.current.has(draftId)) return;
    const targetMsg = messagesRef.current.find((m) => m.id === messageId);
    const targetDraft = targetMsg?.draftExpenses?.find((d) => d.id === draftId);
    if (!targetDraft || targetDraft.status === "confirmed" || targetDraft.status === "saving") {
      return;
    }
    patchDraft(messageId, draftId, { status: "cancelled", error: undefined });
    toast.info("Expense preview discarded. Nothing was saved.");
  };

  const handleBatchConfirm = async (
    messageId: string,
    mode: "all" | "retry-failed"
  ) => {
    if (inFlightBatchMsgsRef.current.has(messageId)) return;
    const targetMsg = messagesRef.current.find((m) => m.id === messageId);
    const drafts = targetMsg?.draftExpenses;
    if (!drafts || drafts.length === 0) return;

    const targetStatuses =
      mode === "retry-failed"
        ? (["failed"] as const)
        : (["pending", "failed"] as const);

    const hasTargets = drafts.some((d) => targetStatuses.includes(d.status as any));
    if (!hasTargets) return;

    inFlightBatchMsgsRef.current.add(messageId);
    setBatchBusyMessageIds((prev) => ({ ...prev, [messageId]: true }));

    try {
      const { savedCount, failedCount } = await executeBatchDraftSave({
        drafts,
        targetStatuses,
        inFlightIds: inFlightDraftIdsRef.current,
        saveFn: createExpense,
        patchDraft: (id, fields) => patchDraft(messageId, id, fields),
      });

      if (savedCount > 0) {
        invalidateDashboardQueries();
      }

      if (savedCount > 0 && failedCount === 0) {
        toast.success(
          `Saved ${savedCount} expense${savedCount > 1 ? "s" : ""} to your budget!`
        );
      } else if (savedCount > 0 && failedCount > 0) {
        toast.warning(
          `Saved ${savedCount} expense${savedCount > 1 ? "s" : ""}, but ${failedCount} failed. Fix or retry only the failed item${failedCount > 1 ? "s" : ""}.`
        );
      } else if (failedCount > 0) {
        toast.error(
          `Failed to save ${failedCount} expense${failedCount > 1 ? "s" : ""}. Review the errors and retry.`
        );
      }
    } finally {
      inFlightBatchMsgsRef.current.delete(messageId);
      setBatchBusyMessageIds((prev) => {
        const next = { ...prev };
        delete next[messageId];
        return next;
      });
    }
  };

  const handleCancelAll = (messageId: string) => {
    if (inFlightBatchMsgsRef.current.has(messageId)) return;
    setMessages((prev) =>
      prev.map((msg) => {
        if (msg.id !== messageId || !msg.draftExpenses) return msg;
        return {
          ...msg,
          draftExpenses: cancelEligibleDrafts(
            msg.draftExpenses,
            inFlightDraftIdsRef.current
          ),
        };
      })
    );
    toast.info("Remaining expense previews cancelled. Confirmed items remain saved.");
  };

  const handleSubmit = async (textToSubmit?: string) => {
    const trimmed = (typeof textToSubmit === "string" ? textToSubmit : input).trim();
    if (!trimmed || isSubmitting) return;

    const nowStamp = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: nowStamp,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSubmitting(true);

    try {
      // Pure preview extraction (POST /chat NEVER saves to database)
      const res = await postChat(trimmed);
      const buddyMsgId = `b-${Date.now()}`;
      const drafts = mapChatResponseToDrafts(res, trimmed, `draft-${Date.now()}`);

      const buddyMsg: ChatMessage = {
        id: buddyMsgId,
        sender: "buddy",
        text:
          res.reply ||
          res.message ||
          (drafts.length > 1
            ? `I found ${drafts.length} expenses. Review and confirm to save them:`
            : drafts.length === 1
            ? "I found an expense. Review and confirm to save it:"
            : "I reviewed your message."),
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        draftExpenses: drafts.length > 0 ? drafts : undefined,
      };
      setMessages((prev) => [...prev, buddyMsg]);
    } catch (err: any) {
      const errorDetail =
        err?.response?.data?.detail ||
        "Could not extract expenses from your message. Try describing items with amounts, like 'Spent 200 on pizza and 150 on coffee'.";
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: "buddy",
        text: errorDetail,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell title="AI Assistant">
      <div className="max-w-4xl mx-auto flex flex-col h-[calc(100dvh-180px)] md:h-[calc(100vh-140px)] min-h-[420px]">
        {/* Assistant Identity Header (Figma: 2:900) */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-[12px] bg-surface-accent text-emerald grid place-items-center">
              <Sparkles className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[18px] font-semibold text-foreground tracking-tight">
                  Buddy
                </h2>
                <span className="size-2 rounded-full bg-emerald animate-pulse" />
                <span className="text-[11px] font-medium text-emerald">
                  ● Active &amp; Secure
                </span>
              </div>
              <p className="text-[12px] text-text-secondary">
                Your private finance copilot (Preview before save)
              </p>
            </div>
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto py-5 space-y-4 pr-1">
          {messages.map((m) => {
            const drafts = m.draftExpenses;
            const hasMultiDrafts = Boolean(drafts && drafts.length > 1);
            const summary = drafts ? summarizeDraftBatch(drafts) : null;
            const isBatchBusy = Boolean(batchBusyMessageIds[m.id]);

            return (
              <div
                key={m.id}
                className={`flex items-start gap-3 ${
                  m.sender === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                <div
                  className={`size-8 rounded-full grid place-items-center shrink-0 ${
                    m.sender === "user"
                      ? "bg-surface-elevated text-foreground"
                      : "bg-surface-accent text-emerald"
                  }`}
                >
                  {m.sender === "user" ? (
                    <User className="size-4" />
                  ) : (
                    <Bot className="size-4" />
                  )}
                </div>

                <div
                  className={[
                    "rounded-[16px] px-4 py-3 text-[13px] leading-relaxed",
                    hasMultiDrafts
                      ? "max-w-[94%] sm:max-w-[85%] w-full"
                      : "max-w-[90%] sm:max-w-[75%]",
                    m.sender === "user"
                      ? "bg-surface-elevated text-foreground rounded-tr-xs"
                      : "bg-card border border-border text-foreground rounded-tl-xs",
                  ].join(" ")}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>

                  {/* Multi-Expense Batch Summary & Bulk Controls */}
                  {drafts && drafts.length > 1 && summary && (
                    <div className="mt-3 p-3 rounded-[12px] bg-surface-elevated/50 border border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="font-semibold text-foreground">
                          {summary.totalCount} transactions
                        </span>
                        {summary.confirmedCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald/15 text-emerald font-medium">
                            {summary.confirmedCount} saved
                          </span>
                        )}
                        {summary.failedCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-destructive/15 text-destructive font-medium">
                            {summary.failedCount} failed
                          </span>
                        )}
                        {summary.pendingCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-surface-accent text-emerald font-medium">
                            {summary.pendingCount} pending (₹
                            {summary.totalActionableAmount.toLocaleString()})
                          </span>
                        )}
                        {summary.cancelledCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-surface-elevated text-text-muted font-medium">
                            {summary.cancelledCount} cancelled
                          </span>
                        )}
                      </div>

                      {summary.actionableCount > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleCancelAll(m.id)}
                            disabled={isBatchBusy || summary.savingCount > 0}
                            className="px-2.5 py-1.5 rounded-[8px] text-[11px] font-medium text-text-secondary hover:text-destructive border border-border hover:border-destructive/40 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <XCircle className="size-3.5" />
                            <span>Cancel All</span>
                          </button>

                          {summary.failedCount > 0 && summary.pendingCount === 0 ? (
                            <button
                              type="button"
                              onClick={() => handleBatchConfirm(m.id, "retry-failed")}
                              disabled={isBatchBusy || summary.savingCount > 0}
                              className="px-3 py-1.5 rounded-[8px] text-[11px] font-semibold bg-emerald text-canvas hover:bg-emerald/90 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {isBatchBusy ? (
                                <>
                                  <Loader2 className="size-3.5 animate-spin" />
                                  <span>Retrying...</span>
                                </>
                              ) : (
                                <>
                                  <RotateCcw className="size-3.5" />
                                  <span>Retry Failed ({summary.failedCount})</span>
                                </>
                              )}
                            </button>
                          ) : (
                            <>
                              {summary.failedCount > 0 && (
                                <button
                                  type="button"
                                  onClick={() => handleBatchConfirm(m.id, "retry-failed")}
                                  disabled={isBatchBusy || summary.savingCount > 0}
                                  className="px-2.5 py-1.5 rounded-[8px] text-[11px] font-medium border border-destructive/40 text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  <RotateCcw className="size-3.5" />
                                  <span>Retry Failed ({summary.failedCount})</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleBatchConfirm(m.id, "all")}
                                disabled={isBatchBusy || summary.savingCount > 0}
                                className="px-3 py-1.5 rounded-[8px] text-[11px] font-semibold bg-emerald text-canvas hover:bg-emerald/90 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {isBatchBusy ? (
                                  <>
                                    <Loader2 className="size-3.5 animate-spin" />
                                    <span>Saving All...</span>
                                  </>
                                ) : (
                                  <>
                                    <CheckCheck className="size-3.5" />
                                    <span>Confirm All</span>
                                  </>
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Independent Editable Draft Cards */}
                  {drafts && drafts.length > 0 && (
                    <div className="mt-3 space-y-2.5">
                      {drafts.map((draft, idx) => (
                        <ExpenseDraftCard
                          key={draft.id}
                          draft={draft}
                          index={idx}
                          totalCount={drafts.length}
                          isBatchBusy={isBatchBusy}
                          onUpdate={(draftId, fields) =>
                            patchDraft(m.id, draftId, fields)
                          }
                          onConfirm={(draftId) =>
                            handleConfirmSingle(m.id, draftId)
                          }
                          onCancel={(draftId) =>
                            handleCancelSingle(m.id, draftId)
                          }
                        />
                      ))}
                    </div>
                  )}

                  <span className="block text-[10px] text-text-secondary mt-1.5 text-right">
                    {m.timestamp}
                  </span>
                </div>
              </div>
            );
          })}

          {isSubmitting && (
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-full bg-surface-accent text-emerald grid place-items-center">
                <Bot className="size-4 animate-spin" />
              </div>
              <div className="rounded-[16px] bg-card border border-border px-4 py-3 text-xs text-text-secondary">
                Buddy is analyzing your expenses...
              </div>
            </div>
          )}
        </div>

        {/* Quick prompt suggestions */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2.5">
          <span className="text-[11px] text-text-secondary font-medium mr-1">
            Try:
          </span>
          {EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSubmit(prompt)}
              className="text-[11px] px-2.5 py-1 rounded-[6px] border border-border/60 bg-surface-elevated/40 text-text-secondary hover:text-foreground hover:border-emerald/40 transition-colors cursor-pointer text-left"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Assistant Composer Footer */}
        <div className="pt-2 border-t border-border/60 shrink-0">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="relative"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              rows={2}
              placeholder="Describe one or more expenses... (e.g. ₹200 on pizza, ₹150 on coffee)"
              className="w-full rounded-[14px] bg-card border border-border pl-4 pr-14 py-3 text-[13px] text-foreground placeholder:text-text-secondary outline-none focus:border-emerald/70 focus:ring-1 focus:ring-emerald/40 resize-none transition-all"
            />
            <button
              type="submit"
              disabled={isSubmitting || !input.trim()}
              aria-label="Send message to Buddy"
              className="absolute right-3 bottom-3.5 size-8 rounded-[10px] bg-emerald text-canvas grid place-items-center disabled:opacity-40 hover:bg-emerald/90 transition-all cursor-pointer"
            >
              <Send className="size-3.5" />
            </button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
