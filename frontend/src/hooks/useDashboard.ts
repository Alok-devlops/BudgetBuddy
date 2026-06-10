import { useQuery } from "@tanstack/react-query";
import { getSummary, getCategoryBreakdown, getExpenses } from "@/api/client";
import { mockSummary, mockBreakdown, mockExpenses } from "@/api/mock";

export const useSummary = () =>
  useQuery({
    queryKey: ["summary"],
    queryFn: async () => {
      try { return await getSummary(); } catch { return mockSummary; }
    },
    staleTime: 30_000,
  });

export const useCategoryBreakdown = () =>
  useQuery({
    queryKey: ["category-breakdown"],
    queryFn: async () => {
      try { return await getCategoryBreakdown(); } catch { return mockBreakdown; }
    },
    staleTime: 30_000,
  });

export const useExpenses = (limit = 5) =>
  useQuery({
    queryKey: ["expenses", limit],
    queryFn: async () => {
      try { return await getExpenses(limit); } catch { return mockExpenses; }
    },
    staleTime: 30_000,
  });
