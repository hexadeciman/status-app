import type { LucideIcon } from "lucide-react";
import { AnimatedValue } from "@/components/dashboard/AnimatedValue";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type SummaryCardProps = {
  icon: LucideIcon;
  value: number;
  title: string;
  subtitle: string;
  suffix?: string;
  tone?: "healthy" | "warning" | "critical";
};

export function SummaryCard({ icon: Icon, value, title, subtitle, suffix, tone = "healthy" }: SummaryCardProps) {
  return (
    <Card className="flex min-h-32 min-w-[260px] items-center justify-between p-5 md:min-w-0">
      <div>
        <AnimatedValue
          value={value}
          suffix={suffix}
          className={cn(
            "block text-3xl font-bold",
            tone === "healthy" && "text-emerald-600",
            tone === "warning" && "text-amber-600",
            tone === "critical" && "text-red-600",
          )}
        />
        <div className="mt-2 font-semibold">{title}</div>
        <div className="mt-1 text-sm text-muted-foreground">{subtitle}</div>
      </div>
      <div
        className={cn(
          "grid h-16 w-16 shrink-0 place-items-center rounded-full",
          tone === "healthy" && "bg-emerald-50 text-emerald-600",
          tone === "warning" && "bg-amber-50 text-amber-600",
          tone === "critical" && "bg-red-50 text-red-600",
        )}
      >
        <Icon className="h-7 w-7" />
      </div>
    </Card>
  );
}
