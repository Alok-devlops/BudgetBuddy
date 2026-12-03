import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Send,
  Sparkles,
  AlertCircle,
  Bot,
  User,
  CheckCircle2,
  XCircle,
  Loader2,
  Check,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { postChat, createExpense } from "@/api/client";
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
      { name: "description", content: "Chat with Buddy to extract, log, and analyze your expenses." },
    ],
  }),
  component: AssistantPage,
});

export interface PendingExpenseDraft {
  id: string;
  amount: number | string;
  category: string;
  description: string;
  status: "pending" | "saving" | "confirmed" | "cancelled";
  savedExpenseId?: number | string;
  error?: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "buddy";
  text: string;
  timestamp: string;
  draftExpense?: PendingExpenseDraft;
}

const EXAMPLE_PROMPTS = [
  "Spent 250 on pizza",
  "Spent 100 on coffee",
  "Paid 1,500 electricity bill",
  "Spent 400 for groceries",
];

function AssistantPage() {
  const search = Route.useSearch();
  const [input, setInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "buddy",
      text: "Hi Ananya! I'm Buddy, your personal finance copilot. Describe your expenses naturally (e.g., 'Spent 200 on pizza') and I'll prepare a preview for you to review and confirm before saving.",
      timestamp: "Today",
    },
  ]);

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

    // Fallback if URL query parameter was used
    if (!transferred && search.prompt) {
      transferred = search.prompt;
      // Sanitize URL immediately to protect financial privacy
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

  // Helper to update draft fields for a specific message
  const updateDraft = (messageId: string, fields: Partial<PendingExpenseDraft>) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId && msg.draftExpense
          ? { ...msg, draftExpense: { ...msg.draftExpense, ...fields } }
          : msg
      )
    );
  };

  // Explicit confirmation: calls POST /expenses
  const handleConfirmExpense = async (messageId: string, draft: PendingExpenseDraft) => {
    const numericAmount = parseFloat(String(draft.amount));
    if (isNaN(numericAmount) || numericAmount <= 0) {
      toast.error("Please enter a valid expense amount greater than 0.");
      return;
    }
    const cleanCategory = draft.category.trim();
    if (!cleanCategory) {
      toast.error("Please enter a category for the expense.");
      return;
    }
    const cleanDescription = (draft.description || draft.category).trim();

    updateDraft(messageId, { status: "saving", error: undefined });

    try {
      const saved = await createExpense({
        amount: numericAmount,
        category: cleanCategory,
        description: cleanDescription,
      });

      updateDraft(messageId, {
        status: "confirmed",
        savedExpenseId: saved.id,
        amount: saved.amount,
        category: saved.category,
        description: saved.title || saved.description,
      });
      toast.success("Expense saved to your budget!");
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.detail || "Failed to persist expense. Please try again.";
      updateDraft(messageId, { status: "pending", error: errorMsg });
      toast.error(errorMsg);
    }
  };

  // User cancellation: discards draft without database persistence
  const handleCancelExpense = (messageId: string) => {
    updateDraft(messageId, { status: "cancelled" });
    toast.info("Expense preview discarded. Nothing was saved.");
  };

  const handleSubmit = async (textToSubmit?: string) => {
    const trimmed = (typeof textToSubmit === "string" ? textToSubmit : input).trim();
    if (!trimmed || isSubmitting) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsSubmitting(true);

    try {
      // 1. Call non-persisting extraction/preview endpoint (POST /chat)
      const res = await postChat(trimmed);

      const previewData = res.expense || (res.expenses && res.expenses[0]);

      if (previewData && res.requires_confirmation) {
        const buddyMsgId = `b-${Date.now()}`;
        const draft: PendingExpenseDraft = {
          id: `draft-${Date.now()}`,
          amount: previewData.amount,
          category: previewData.category,
          description: previewData.description || previewData.title || trimmed,
          status: "pending",
        };

        const buddyMsg: ChatMessage = {
          id: buddyMsgId,
          sender: "buddy",
          text:
            res.reply ||
            `I found an expense of ₹${previewData.amount} under "${previewData.category}". Review and confirm to save it:`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          draftExpense: draft,
        };
        setMessages((prev) => [...prev, buddyMsg]);
      } else {
        const buddyMsg: ChatMessage = {
          id: `b-${Date.now()}`,
          sender: "buddy",
          text: res.reply || res.message || "I reviewed your message.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, buddyMsg]);
      }
    } catch (err: any) {
      const errorDetail =
        err?.response?.data?.detail ||
        "Could not extract expense from your message. Currently, single expenses like 'Spent 200 on pizza' are supported.";
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: "buddy",
        text: errorDetail,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell title="AI Assistant">
      <div className="max-w-4xl mx-auto flex flex-col h-[calc(100vh-140px)] min-h-[500px]">
        {/* Assistant Identity Header (Figma: 2:900) */}
        <div className="flex items-center justify-between pb-4 border-b border-border/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-[12px] bg-surface-accent text-emerald grid place-items-center">
              <Sparkles className="size-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[18px] font-semibold text-foreground tracking-tight">Buddy</h2>
                <span className="size-2 rounded-full bg-emerald animate-pulse" />
                <span className="text-[11px] font-medium text-emerald">● Active & Secure</span>
              </div>
              <p className="text-[12px] text-text-secondary">Your private finance copilot (Preview before save)</p>
            </div>
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto py-5 space-y-4 pr-1">
          {messages.map((m) => {
            const draft = m.draftExpense;
            return (
              <div
                key={m.id}
                className={`flex items-start gap-3 ${m.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div
                  className={`size-8 rounded-full grid place-items-center shrink-0 ${
                    m.sender === "user"
                      ? "bg-surface-elevated text-foreground"
                      : "bg-surface-accent text-emerald"
                  }`}
                >
                  {m.sender === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
                </div>

                <div
                  className={`rounded-[16px] px-4 py-3 max-w-[90%] sm:max-w-[75%] text-[13px] leading-relaxed ${
                    m.sender === "user"
                      ? "bg-surface-elevated text-foreground rounded-tr-xs"
                      : "bg-card border border-border text-foreground rounded-tl-xs"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>

                  {/* Pending Editable Preview Card */}
                  {draft && (draft.status === "pending" || draft.status === "saving") && (
                    <div className="mt-3 p-3.5 rounded-[14px] bg-surface-elevated/70 border border-emerald/30 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-emerald font-semibold text-[11px] uppercase tracking-wider">
                          <Sparkles className="size-3.5" />
                          <span>Expense Preview (Unsaved)</span>
                        </div>
                        <span className="text-[10px] text-text-secondary font-medium">Editable</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {/* Amount Field */}
                        <div>
                          <label className="block text-[10px] font-medium text-text-secondary mb-1">
                            Amount (₹)
                          </label>
                          <div className="relative">
                            <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-text-secondary font-semibold">
                              ₹
                            </span>
                            <input
                              type="number"
                              step="any"
                              min="0.01"
                              value={draft.amount}
                              disabled={draft.status === "saving"}
                              onChange={(e) => updateDraft(m.id, { amount: e.target.value })}
                              className="w-full bg-card border border-border rounded-[8px] pl-6 pr-2 py-1.5 text-xs text-foreground font-semibold focus:border-emerald/70 focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Category Field */}
                        <div>
                          <label className="block text-[10px] font-medium text-text-secondary mb-1">
                            Category
                          </label>
                          <input
                            type="text"
                            value={draft.category}
                            disabled={draft.status === "saving"}
                            onChange={(e) => updateDraft(m.id, { category: e.target.value })}
                            className="w-full bg-card border border-border rounded-[8px] px-2.5 py-1.5 text-xs text-foreground focus:border-emerald/70 focus:outline-none capitalize"
                          />
                        </div>

                        {/* Description Field */}
                        <div>
                          <label className="block text-[10px] font-medium text-text-secondary mb-1">
                            Description
                          </label>
                          <input
                            type="text"
                            value={draft.description}
                            disabled={draft.status === "saving"}
                            onChange={(e) => updateDraft(m.id, { description: e.target.value })}
                            className="w-full bg-card border border-border rounded-[8px] px-2.5 py-1.5 text-xs text-foreground focus:border-emerald/70 focus:outline-none"
                          />
                        </div>
                      </div>

                      {draft.error && (
                        <div className="text-[11px] text-red-400 flex items-center gap-1">
                          <AlertCircle className="size-3.5" />
                          <span>{draft.error}</span>
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-2 pt-1 border-t border-border/40">
                        <button
                          type="button"
                          onClick={() => handleCancelExpense(m.id)}
                          disabled={draft.status === "saving"}
                          className="px-3 py-1.5 rounded-[8px] text-xs text-text-secondary hover:text-red-400 border border-border hover:border-red-400/40 transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <X className="size-3.5" />
                          <span>Cancel</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleConfirmExpense(m.id, draft)}
                          disabled={draft.status === "saving"}
                          className="px-3.5 py-1.5 rounded-[8px] text-xs font-semibold bg-emerald text-canvas hover:bg-emerald/90 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          {draft.status === "saving" ? (
                            <>
                              <Loader2 className="size-3.5 animate-spin" />
                              <span>Saving...</span>
                            </>
                          ) : (
                            <>
                              <Check className="size-3.5" />
                              <span>Confirm & Save</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Confirmed State Card */}
                  {draft && draft.status === "confirmed" && (
                    <div className="mt-3 p-3 rounded-[12px] bg-emerald/10 border border-emerald/40 text-xs text-foreground">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-1.5 text-emerald font-semibold text-[11px] uppercase tracking-wider">
                          <CheckCircle2 className="size-3.5" />
                          <span>Saved to Budget</span>
                        </div>
                        {draft.savedExpenseId && (
                          <span className="text-[10px] text-emerald/80 font-mono">
                            ID: #{draft.savedExpenseId}
                          </span>
                        )}
                      </div>
                      <div className="flex justify-between items-center font-medium mt-1">
                        <span>{draft.description || draft.category}</span>
                        <span className="text-emerald font-semibold text-sm">
                          ₹{Number(draft.amount).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-text-secondary text-[11px] mt-0.5">
                        Category: {draft.category}
                      </p>
                    </div>
                  )}

                  {/* Cancelled State Card */}
                  {draft && draft.status === "cancelled" && (
                    <div className="mt-3 p-3 rounded-[12px] bg-surface-elevated/40 border border-border/60 text-xs text-text-secondary flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <XCircle className="size-4 text-text-muted" />
                        <span className="italic">Preview discarded. Nothing was saved to your database.</span>
                      </div>
                      <span className="text-[10px] text-text-muted uppercase tracking-wider">Cancelled</span>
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
                Buddy is analyzing your expense...
              </div>
            </div>
          )}
        </div>

        {/* Quick prompt suggestions */}
        <div className="flex flex-wrap items-center gap-1.5 pb-2.5">
          <span className="text-[11px] text-text-secondary font-medium mr-1">Try:</span>
          {EXAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSubmit(prompt)}
              className="text-[11px] px-2.5 py-1 rounded-[6px] border border-border/60 bg-surface-elevated/40 text-text-secondary hover:text-foreground hover:border-emerald/40 transition-colors cursor-pointer"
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
              placeholder="Ask Buddy or describe expenses... (e.g. Spent 200 on pizza)"
              className="w-full rounded-[14px] bg-card border border-border pl-4 pr-14 py-3 text-[13px] text-foreground placeholder:text-text-secondary outline-none focus:border-emerald/70 focus:ring-1 focus:ring-emerald/40 resize-none transition-all"
            />
            <button
              type="submit"
              disabled={isSubmitting || !input.trim()}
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
