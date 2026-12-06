import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import type { PendingExpenseDraft } from "@/lib/expenseDrafts";

interface ExpenseDraftCardProps {
  draft: PendingExpenseDraft;
  index: number;
  totalCount: number;
  isBatchBusy?: boolean;
  onUpdate: (draftId: string, fields: Partial<PendingExpenseDraft>) => void;
  onConfirm: (draftId: string) => void;
  onCancel: (draftId: string) => void;
}

export function ExpenseDraftCard({
  draft,
  index,
  totalCount,
  isBatchBusy = false,
  onUpdate,
  onConfirm,
  onCancel,
}: ExpenseDraftCardProps) {
  const isSaving = draft.status === "saving";
  const isFailed = draft.status === "failed";
  const isActionDisabled = isSaving || isBatchBusy;

  if (draft.status === "confirmed") {
    return (
      <div
        className="p-3 rounded-[12px] bg-emerald/10 border border-emerald/40 text-xs text-foreground"
        data-testid={`draft-card-confirmed-${draft.id}`}
      >
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1.5 text-emerald font-semibold text-[11px] uppercase tracking-wider">
            <CheckCircle2 className="size-3.5 shrink-0" />
            <span>
              {totalCount > 1 ? `#${index + 1} Saved to Budget` : "Saved to Budget"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-emerald/85">
            {draft.savedDate && <span>Logged {draft.savedDate}</span>}
            {draft.savedExpenseId !== undefined && (
              <span className="font-mono">ID: #{draft.savedExpenseId}</span>
            )}
          </div>
        </div>
        <div className="flex justify-between items-center gap-3 font-medium mt-1">
          <span className="truncate">{draft.description || draft.category}</span>
          <span className="text-emerald font-semibold text-sm shrink-0">
            ₹{Number(draft.amount).toLocaleString()}
          </span>
        </div>
        <p className="text-text-secondary text-[11px] mt-0.5 capitalize">
          Category: {draft.category}
        </p>
      </div>
    );
  }

  if (draft.status === "cancelled") {
    return (
      <div
        className="p-3 rounded-[12px] bg-surface-elevated/40 border border-border/60 text-xs text-text-secondary flex items-center justify-between gap-2"
        data-testid={`draft-card-cancelled-${draft.id}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <XCircle className="size-4 text-text-muted shrink-0" />
          <span className="italic truncate">
            {draft.description || draft.category} — discarded. Nothing was saved.
          </span>
        </div>
        <span className="text-[10px] text-text-muted uppercase tracking-wider shrink-0">
          Cancelled
        </span>
      </div>
    );
  }

  return (
    <div
      className={[
        "p-3.5 rounded-[14px] bg-surface-elevated/70 border space-y-3 transition-colors",
        isFailed ? "border-destructive/50 bg-destructive/5" : "border-emerald/30",
      ].join(" ")}
      data-testid={`draft-card-${draft.status}-${draft.id}`}
    >
      {/* Card Header */}
      <div className="flex items-center justify-between gap-2">
        <div
          className={[
            "flex items-center gap-1.5 font-semibold text-[11px] uppercase tracking-wider",
            isFailed ? "text-destructive" : "text-emerald",
          ].join(" ")}
        >
          {isFailed ? (
            <AlertCircle className="size-3.5 shrink-0" />
          ) : (
            <Sparkles className="size-3.5 shrink-0" />
          )}
          <span>
            {totalCount > 1 ? `Expense #${index + 1}` : "Expense Preview"} •{" "}
            {isSaving ? "Saving" : isFailed ? "Save Failed" : "Unsaved"}
          </span>
        </div>
        <span className="text-[10px] text-text-secondary font-medium">Editable</span>
      </div>

      {/* Editable Transaction Fields */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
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
              aria-label={`Expense ${index + 1} amount`}
              value={draft.amount}
              disabled={isActionDisabled}
              onChange={(e) =>
                onUpdate(draft.id, { amount: e.target.value, error: undefined })
              }
              className="w-full bg-card border border-border rounded-[8px] pl-6 pr-2 py-1.5 text-xs text-foreground font-semibold focus:border-emerald/70 focus:outline-none disabled:opacity-60"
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
            aria-label={`Expense ${index + 1} category`}
            value={draft.category}
            disabled={isActionDisabled}
            onChange={(e) =>
              onUpdate(draft.id, { category: e.target.value, error: undefined })
            }
            className="w-full bg-card border border-border rounded-[8px] px-2.5 py-1.5 text-xs text-foreground focus:border-emerald/70 focus:outline-none capitalize disabled:opacity-60"
          />
        </div>

        {/* Description Field */}
        <div>
          <label className="block text-[10px] font-medium text-text-secondary mb-1">
            Description
          </label>
          <input
            type="text"
            aria-label={`Expense ${index + 1} description`}
            value={draft.description}
            disabled={isActionDisabled}
            onChange={(e) =>
              onUpdate(draft.id, { description: e.target.value, error: undefined })
            }
            className="w-full bg-card border border-border rounded-[8px] px-2.5 py-1.5 text-xs text-foreground focus:border-emerald/70 focus:outline-none disabled:opacity-60"
          />
        </div>

        {/* Date Field (Preview-only) */}
        <div>
          <label className="flex items-center gap-1 text-[10px] font-medium text-text-secondary mb-1">
            <Calendar className="size-3 text-text-muted" />
            <span>Date (Preview)</span>
          </label>
          <input
            type="date"
            aria-label={`Expense ${index + 1} preview date`}
            value={draft.date || ""}
            disabled={isActionDisabled}
            onChange={(e) =>
              onUpdate(draft.id, {
                date: e.target.value || undefined,
                error: undefined,
              })
            }
            className="w-full bg-card border border-border rounded-[8px] px-2.5 py-1.5 text-xs text-foreground focus:border-emerald/70 focus:outline-none disabled:opacity-60 [color-scheme:dark]"
          />
        </div>
      </div>

      {/* Honest preview-only date disclaimer when a date is shown */}
      {draft.date && (
        <p className="text-[10px] text-text-muted leading-snug">
          Extracted date ({draft.date}) is preview-only; saving currently logs the transaction under today&apos;s date.
        </p>
      )}

      {/* Per-Item Error Feedback */}
      {draft.error && (
        <div
          className="text-[11px] text-destructive flex items-start gap-1.5 bg-destructive/10 border border-destructive/30 rounded-[8px] px-2.5 py-1.5"
          role="alert"
        >
          <AlertCircle className="size-3.5 shrink-0 mt-0.5" />
          <span>{draft.error}</span>
        </div>
      )}

      {/* Per-Item Actions */}
      <div className="flex items-center justify-end gap-2 pt-1.5 border-t border-border/40">
        <button
          type="button"
          onClick={() => onCancel(draft.id)}
          disabled={isActionDisabled}
          className="px-3 py-1.5 rounded-[8px] text-xs text-text-secondary hover:text-destructive border border-border hover:border-destructive/40 transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <X className="size-3.5" />
          <span>Cancel</span>
        </button>

        <button
          type="button"
          onClick={() => onConfirm(draft.id)}
          disabled={isActionDisabled}
          className="px-3.5 py-1.5 rounded-[8px] text-xs font-semibold bg-emerald text-canvas hover:bg-emerald/90 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSaving ? (
            <>
              <Loader2 className="size-3.5 animate-spin" />
              <span>Saving...</span>
            </>
          ) : isFailed ? (
            <>
              <RotateCcw className="size-3.5" />
              <span>Retry Save</span>
            </>
          ) : (
            <>
              <Check className="size-3.5" />
              <span>Confirm &amp; Save</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
