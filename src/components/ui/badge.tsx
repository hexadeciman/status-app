import { cn } from "@/lib/utils";

type BadgeProps = React.HTMLAttributes<HTMLDivElement> & {
  tone?: "healthy" | "warning" | "critical" | "neutral";
};

export function Badge({ className, tone = "neutral", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex h-8 items-center gap-2 rounded-full border px-3 text-sm font-semibold",
        tone === "healthy" && "border-emerald-200 bg-emerald-50 text-emerald-700",
        tone === "warning" && "border-amber-200 bg-amber-50 text-amber-700",
        tone === "critical" && "border-red-200 bg-red-50 text-red-700",
        tone === "neutral" && "border-border bg-muted/60 text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}
