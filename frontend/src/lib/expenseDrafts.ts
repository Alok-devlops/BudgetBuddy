import type { ChatResponse, Expense, ExpenseCreatePayload, ExtractedExpensePreview } from "@/api/client";

export type DraftStatus = "pending" | "saving" | "confirmed" | "cancelled" | "failed";

export interface PendingExpenseDraft {
  id: string;
  amount: number | string;
  category: string;
  description: string;
  /** Preview-only date (YYYY-MM-DD) extracted from input; not persisted historically yet. */
  date?: string;
  confidence?: number;
  status: DraftStatus;
  savedExpenseId?: number | string;
  savedDate?: string;
  error?: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "buddy";
  text: string;
  timestamp: string;
  draftExpenses?: PendingExpenseDraft[];
}

export interface DraftBatchSummary {
  totalCount: number;
  pendingCount: number;
  savingCount: number;
  confirmedCount: number;
  cancelledCount: number;
  failedCount: number;
  actionableCount: number;
  totalActionableAmount: number;
  totalConfirmedAmount: number;
}

function toDraftItem(
  preview: ExtractedExpensePreview,
  fallbackText: string,
  id: string
): PendingExpenseDraft {
  return {
    id,
    amount: preview.amount,
    category: preview.category || "Other",
    description: preview.description || preview.title || fallbackText,
    date: preview.date || undefined,
    confidence: preview.confidence,
    status: "pending",
  };
}

/**
 * Converts a ChatResponse into an array of independent editable draft items.
 * Prefers `res.expenses` (multi-expense), falls back to `res.expense` or scalar fields
 * for backward compatibility without ever discarding additional items.
 */
export function mapChatResponseToDrafts(
  res: ChatResponse,
  fallbackText: string,
  idPrefix = `draft-${Date.now()}`
): PendingExpenseDraft[] {
  if (res.requires_confirmation === false) {
    return [];
  }

  if (Array.isArray(res.expenses) && res.expenses.length > 0) {
    return res.expenses.map((item, idx) =>
      toDraftItem(item, fallbackText, `${idPrefix}-${idx}`)
    );
  }

  if (res.expense) {
    return [toDraftItem(res.expense, fallbackText, `${idPrefix}-0`)];
  }

  if (
    typeof res.amount === "number" &&
    Number.isFinite(res.amount) &&
    res.amount > 0 &&
    (res.category || res.description || res.title)
  ) {
    return [
      toDraftItem(
        {
          amount: res.amount,
          category: res.category || "Other",
          description: res.description || res.title || fallbackText,
          title: res.title || res.description || fallbackText,
        },
        fallbackText,
        `${idPrefix}-0`
      ),
    ];
  }

  return [];
}

/**
 * Validates an editable draft before sending POST /expenses.
 * Note: `date` is intentionally excluded from ExpenseCreatePayload for persistence
 * until backend historical date persistence is implemented.
 */
export function validateDraftForSave(
  draft: PendingExpenseDraft
): { valid: true; payload: ExpenseCreatePayload } | { valid: false; error: string } {
  const rawAmount = typeof draft.amount === "string" ? draft.amount.trim() : draft.amount;
  const numericAmount = typeof rawAmount === "number" ? rawAmount : Number(rawAmount);

  if (rawAmount === "" || !Number.isFinite(numericAmount) || numericAmount <= 0) {
    return {
      valid: false,
      error: "Please enter a valid expense amount greater than 0.",
    };
  }

  const cleanCategory = draft.category.trim();
  if (!cleanCategory) {
    return {
      valid: false,
      error: "Please enter a category for the expense.",
    };
  }

  const cleanDescription = (draft.description || cleanCategory).trim();
  if (!cleanDescription) {
    return {
      valid: false,
      error: "Please enter a description for the expense.",
    };
  }

  return {
    valid: true,
    payload: {
      amount: Math.round(numericAmount * 100) / 100,
      category: cleanCategory,
      description: cleanDescription,
    },
  };
}

export function summarizeDraftBatch(drafts: PendingExpenseDraft[]): DraftBatchSummary {
  let pendingCount = 0;
  let savingCount = 0;
  let confirmedCount = 0;
  let cancelledCount = 0;
  let failedCount = 0;
  let totalActionableAmount = 0;
  let totalConfirmedAmount = 0;

  for (const draft of drafts) {
    const amt = Number(draft.amount);
    const safeAmt = Number.isFinite(amt) && amt > 0 ? amt : 0;

    switch (draft.status) {
      case "pending":
        pendingCount += 1;
        totalActionableAmount += safeAmt;
        break;
      case "saving":
        savingCount += 1;
        totalActionableAmount += safeAmt;
        break;
      case "failed":
        failedCount += 1;
        totalActionableAmount += safeAmt;
        break;
      case "confirmed":
        confirmedCount += 1;
        totalConfirmedAmount += safeAmt;
        break;
      case "cancelled":
        cancelledCount += 1;
        break;
    }
  }

  return {
    totalCount: drafts.length,
    pendingCount,
    savingCount,
    confirmedCount,
    cancelledCount,
    failedCount,
    actionableCount: pendingCount + failedCount,
    totalActionableAmount: Math.round(totalActionableAmount * 100) / 100,
    totalConfirmedAmount: Math.round(totalConfirmedAmount * 100) / 100,
  };
}

export function extractSaveErrorMessage(err: unknown): string {
  const detail = (err as any)?.response?.data?.detail;
  if (typeof detail === "string" && detail.trim()) {
    return detail.trim();
  }
  const message = (err as any)?.message;
  if (typeof message === "string" && message.trim()) {
    return message.trim();
  }
  return "Failed to save expense. Please try again.";
}

export interface SaveDraftResult {
  draftId: string;
  outcome: "saved" | "failed" | "skipped";
  saved?: Expense;
  error?: string;
}

/**
 * Executes a single-draft save protected by a synchronous in-flight Set lock.
 * Guarantees no duplicate POST /expenses calls on double-clicks and never retries
 * already confirmed, cancelled, or actively saving drafts.
 */
export async function executeLockedDraftSave(options: {
  draft: PendingExpenseDraft;
  inFlightIds: Set<string>;
  saveFn: (payload: ExpenseCreatePayload) => Promise<Expense>;
  patchDraft: (draftId: string, fields: Partial<PendingExpenseDraft>) => void;
}): Promise<SaveDraftResult> {
  const { draft, inFlightIds, saveFn, patchDraft } = options;

  if (
    inFlightIds.has(draft.id) ||
    draft.status === "saving" ||
    draft.status === "confirmed" ||
    draft.status === "cancelled"
  ) {
    return { draftId: draft.id, outcome: "skipped" };
  }

  const validation = validateDraftForSave(draft);
  if (!validation.valid) {
    patchDraft(draft.id, { status: "failed", error: validation.error });
    return { draftId: draft.id, outcome: "failed", error: validation.error };
  }

  inFlightIds.add(draft.id);
  patchDraft(draft.id, { status: "saving", error: undefined });

  try {
    const saved = await saveFn(validation.payload);
    patchDraft(draft.id, {
      status: "confirmed",
      savedExpenseId: saved.id,
      savedDate: saved.date,
      amount: saved.amount,
      category: saved.category,
      description: saved.title || saved.description || validation.payload.description || "",
      error: undefined,
    });
    return { draftId: draft.id, outcome: "saved", saved };
  } catch (err) {
    const errorMsg = extractSaveErrorMessage(err);
    patchDraft(draft.id, { status: "failed", error: errorMsg });
    return { draftId: draft.id, outcome: "failed", error: errorMsg };
  } finally {
    inFlightIds.delete(draft.id);
  }
}

/**
 * Sequentially confirms a filtered set of drafts (all pending/failed, or failed-only on retry).
 * Each transaction posts independently to POST /expenses so partial failures leave
 * succeeded items confirmed and only failed items retryable.
 */
export async function executeBatchDraftSave(options: {
  drafts: PendingExpenseDraft[];
  targetStatuses: ReadonlyArray<DraftStatus>;
  inFlightIds: Set<string>;
  saveFn: (payload: ExpenseCreatePayload) => Promise<Expense>;
  patchDraft: (draftId: string, fields: Partial<PendingExpenseDraft>) => void;
}): Promise<{ savedCount: number; failedCount: number; skippedCount: number }> {
  const { drafts, targetStatuses, inFlightIds, saveFn, patchDraft } = options;
  const targets = drafts.filter((d) => targetStatuses.includes(d.status));

  let savedCount = 0;
  let failedCount = 0;
  let skippedCount = 0;

  for (const draft of targets) {
    const result = await executeLockedDraftSave({
      draft,
      inFlightIds,
      saveFn,
      patchDraft,
    });
    if (result.outcome === "saved") {
      savedCount += 1;
    } else if (result.outcome === "failed") {
      failedCount += 1;
    } else {
      skippedCount += 1;
    }
  }

  return { savedCount, failedCount, skippedCount };
}

/**
 * Cancels pending/failed drafts while preserving confirmed, cancelled, saving,
 * and any drafts currently locked in `inFlightIds` (preventing sub-frame races
 * when Cancel All runs while an individual save request is already in flight).
 */
export function cancelEligibleDrafts(
  drafts: PendingExpenseDraft[],
  inFlightIds: ReadonlySet<string>
): PendingExpenseDraft[] {
  return drafts.map((d) =>
    !inFlightIds.has(d.id) && (d.status === "pending" || d.status === "failed")
      ? { ...d, status: "cancelled", error: undefined }
      : d
  );
}
