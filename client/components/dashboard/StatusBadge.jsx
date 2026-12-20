import { STATUS_BADGE_STYLES } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function StatusBadge({ status, className }) {
  const style =
    STATUS_BADGE_STYLES[status] ||
    "bg-muted text-muted-foreground border border-border";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2 py-0.5 font-mono text-[11px] font-semibold whitespace-nowrap",
        style,
        className
      )}
    >
      {status}
    </span>
  );
}
