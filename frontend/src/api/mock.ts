import type { Summary, CategoryBreakdownItem, Expense } from "./client";

const wave = (base: number, n = 16) =>
  Array.from({ length: n }, (_, i) =>
    Math.max(0, base + Math.sin(i / 1.7) * base * 0.25 + (Math.random() - 0.5) * base * 0.15),
  );

export const mockSummary: Summary = {
  total_spent: 12500,
  total_transactions: 42,
  average_expense: 298,
  top_category: { name: "Food", amount: 4500, percent: 36 },
  trends: {
    total_spent: wave(60),
    total_transactions: wave(40),
    average_expense: wave(50),
    top_category: wave(45),
  },
  vs_last_month: { total_spent: 18, total_transactions: 12, average_expense: 8 },
  budget: { spent: 12500, total: 17500 },
};

export const mockBreakdown: CategoryBreakdownItem[] = [
  { category: "Food", amount: 4500, percent: 36 },
  { category: "Shopping", amount: 3200, percent: 25 },
  { category: "Transport", amount: 2100, percent: 17 },
  { category: "Entertainment", amount: 1350, percent: 11 },
  { category: "Bills & Utilities", amount: 900, percent: 7 },
  { category: "Others", amount: 450, percent: 4 },
];

export const mockExpenses: Expense[] = [
  { id: 1, title: "Pizza from Domino's", category: "Food", amount: 350, date: "May 24" },
  { id: 2, title: "Auto Ride", category: "Transport", amount: 120, date: "May 24" },
  { id: 3, title: "T-Shirt", category: "Shopping", amount: 899, date: "May 23" },
  { id: 4, title: "Movie Tickets", category: "Entertainment", amount: 500, date: "May 22" },
  { id: 5, title: "Electricity Bill", category: "Bills & Utilities", amount: 850, date: "May 21" },
];
