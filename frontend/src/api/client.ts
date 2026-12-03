import axios from "axios";

const baseURL =
  (typeof import.meta !== "undefined" &&
    ((import.meta as any).env?.VITE_API_URL || (import.meta as any).env?.VITE_API_BASE_URL)) ||
  "http://localhost:8000";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

export interface Summary {
  total_spent: number;
  total_transactions: number;
  average_expense: number;
  top_category?: { name: string; amount: number; percent: number };
  trends?: {
    total_spent?: number[];
    total_transactions?: number[];
    average_expense?: number[];
    top_category?: number[];
  };
  vs_last_month?: {
    total_spent?: number;
    total_transactions?: number;
    average_expense?: number;
  };
  budget?: { spent: number; total: number };
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percent: number;
}

export interface Expense {
  id: number | string;
  title: string;
  description?: string;
  category: string;
  amount: number;
  date: string;
  created_at?: string;
}

export interface ExtractedExpensePreview {
  amount: number;
  category: string;
  description: string;
  title: string;
  date?: string;
  confidence?: number;
}

export interface ChatResponse {
  message?: string;
  reply?: string;
  amount?: number;
  category?: string;
  description?: string;
  title?: string;
  expense?: ExtractedExpensePreview;
  expenses?: ExtractedExpensePreview[];
  requires_confirmation?: boolean;
}

export interface ExpenseCreatePayload {
  amount: number;
  category: string;
  description?: string;
  title?: string;
  date?: string;
}

export const getSummary = () => api.get<Summary>("/summary").then((r) => r.data);
export const getCategoryBreakdown = () =>
  api.get<CategoryBreakdownItem[]>("/category-breakdown").then((r) => r.data);
export const getExpenses = (limit = 10) =>
  api.get<Expense[]>("/expenses", { params: { limit } }).then((r) => r.data);
export const createExpense = (payload: ExpenseCreatePayload) =>
  api.post<Expense>("/expenses", payload).then((r) => r.data);
export const postChat = (message: string) =>
  api.post<ChatResponse>("/chat", { message }).then((r) => r.data);
export const deleteExpense = (id: Expense["id"]) =>
  api.delete(`/expenses/${id}`).then((r) => r.data);
