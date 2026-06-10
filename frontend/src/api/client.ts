import axios from "axios";

const baseURL =
  (typeof import.meta !== "undefined" && (import.meta as any).env?.VITE_API_BASE_URL) ||
  "http://localhost:8000";

export const api = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

export interface Summary {
  total_spent: number;
  total_transactions: number;
  average_expense: number;
  trends?: {
    total_spent?: number[];
    total_transactions?: number[];
    average_expense?: number[];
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
  category: string;
  amount: number;
  date: string;
}

export const getSummary = () => api.get<Summary>("/summary").then((r) => r.data);
export const getCategoryBreakdown = () =>
  api.get<CategoryBreakdownItem[]>("/category-breakdown").then((r) => r.data);
export const getExpenses = (limit = 10) =>
  api.get<Expense[]>("/expenses", { params: { limit } }).then((r) => r.data);
export const postChat = (message: string) =>
  api.post<{ expense?: Expense; reply?: string }>("/chat", { message }).then((r) => r.data);
export const deleteExpense = (id: Expense["id"]) =>
  api.delete(`/expenses/${id}`).then((r) => r.data);
