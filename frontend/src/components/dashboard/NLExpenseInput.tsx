import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postChat } from "@/api/client";

const EXAMPLES = ["Coffee for 120", "Electricity bill 850", "Book for 300"];

export function NLExpenseInput() {
  const [value, setValue] = useState("");
  const qc = useQueryClient();
  const mutation = useMutation({
    mutationFn: (msg: string) => postChat(msg),
    onSuccess: () => {
      setValue("");
      qc.invalidateQueries({ queryKey: ["summary"] });
      qc.invalidateQueries({ queryKey: ["expenses"] });
      qc.invalidateQueries({ queryKey: ["category-breakdown"] });
    },
  });

  return (
    <div className="glass-card p-5 relative overflow-hidden">
      <div
        className="absolute -top-24 -right-20 size-60 rounded-full opacity-25 blur-3xl pointer-events-none"
        style={{ background: "var(--gradient-primary)" }}
      />
      <div className="relative flex items-center gap-2 mb-3">
        <Sparkles className="size-4 text-primary" />
        <h3 className="text-sm font-medium">Add expense in natural language</h3>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (value.trim()) mutation.mutate(value.trim());
        }}
        className="relative"
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="e.g. Spent 200 on pizza"
          className="w-full rounded-xl bg-secondary/60 border border-border pl-4 pr-12 py-3 text-sm outline-none focus:border-primary/60 focus:ring-4 focus:ring-primary/15 transition"
        />
        <button
          type="submit"
          disabled={mutation.isPending || !value.trim()}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 size-9 rounded-lg grid place-items-center text-primary-foreground disabled:opacity-50 hover:scale-105 transition"
          style={{ background: "var(--gradient-primary)" }}
        >
          <Send className="size-4" />
        </button>
      </form>
      <div className="flex flex-wrap gap-2 mt-3">
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => setValue(ex)}
            className="text-xs px-2.5 py-1 rounded-full border border-border bg-secondary/40 text-muted-foreground hover:text-foreground hover:border-primary/40 transition"
          >
            {ex}
          </button>
        ))}
      </div>
    </div>
  );
}
