import type { LucideIcon } from "lucide-react";
import { AnimatedValue } from "@/components/dashboard/AnimatedValue";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type SummaryCardProps = {
  icon: LucideIcon;
  value: number | null;
  title: string;
  subtitle: string;
  suffix?: string;
  tone?: "healthy" | "warning" | "critical";
  href?: string;
  compact?: boolean;
};

export function SummaryCard({ icon: Icon, value, title, subtitle, suffix, tone = "healthy", href, compact = false }: SummaryCardProps) {
  const content = compact ? (
    <div className="h-full px-4 py-3" title={subtitle}>
      <div className="text-[11px] text-slate-500">{title}</div>
      <div className={cn("mt-1 font-mono text-lg font-medium tabular-nums", tone === "warning" && "text-amber-800", tone === "critical" && "text-red-700")}>
        {value === null ? "—" : `${value}${suffix ?? ""}`}
      </div>
      <span className="sr-only">{subtitle}</span>
    </div>
  ) : (
    <Card className={cn(
      "h-full rounded-xl p-4 shadow-none sm:px-5",
      href && "transition-colors hover:border-amber-400 hover:bg-amber-50/40",
    )}>
      <div className="flex items-center justify-between gap-2 max-[359px]:min-h-10">
        <div className="text-xs font-medium text-muted-foreground sm:text-sm">{title}</div>
        <Icon aria-hidden="true" className={cn("h-4 w-4 shrink-0",
          tone === "healthy" && "text-slate-400",
          tone === "warning" && "text-amber-700",
          tone === "critical" && "text-red-700",
        )} />
      </div>
      <div className={cn("mt-2 text-3xl font-semibold leading-none tracking-tight tabular-nums",
        tone === "warning" && "text-amber-800",
        tone === "critical" && "text-red-700",
      )}>
        {value === null ? <span>—</span> : <AnimatedValue value={value} suffix={suffix} />}
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{subtitle}</p>
    </Card>
  );
  return href ? <a href={href} className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600">{content}</a> : content;
}
