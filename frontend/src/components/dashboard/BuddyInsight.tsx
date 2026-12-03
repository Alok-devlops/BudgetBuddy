import { Link } from "@tanstack/react-router";

export function BuddyInsight() {
  return (
    <div
      className="rounded-[12px] bg-card/70 border border-border/70 px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-text-secondary transition-all hover:border-emerald/30"
      data-node-id="2:752"
      data-name="Buddy insight (secondary)"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className="text-emerald text-[15px] leading-none select-none shrink-0"
          data-node-id="2:753"
        >
          ✧
        </span>
        <div className="min-w-0 truncate">
          <span className="font-medium text-emerald mr-1.5" data-node-id="2:754">
            Spending trend:
          </span>
          <span className="text-text-secondary" data-node-id="2:755">
            You’re spending 8.2% less than this time in October. Small habits add up.
          </span>
        </div>
      </div>

      <Link
        to="/assistant"
        className="text-[11px] font-medium text-emerald hover:underline whitespace-nowrap cursor-pointer shrink-0 flex items-center gap-1"
        data-node-id="2:756"
      >
        <span>Ask Buddy</span>
        <span>→</span>
      </Link>
    </div>
  );
}
