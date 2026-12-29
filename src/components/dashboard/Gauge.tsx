import { AnimatedValue } from "@/components/dashboard/AnimatedValue";
import { cn, usageTone } from "@/lib/utils";

type GaugeProps = {
  value: number;
  label?: string;
  size?: "sm" | "md";
};

export function Gauge({ value, label = "Used", size = "md" }: GaugeProps) {
  const tone = usageTone(value);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dash = (Math.min(100, Math.max(0, value)) / 100) * circumference;

  return (
    <div className={cn("relative grid aspect-square max-w-full place-items-center", size === "md" ? "w-32" : "w-24")}>
      <svg className="-rotate-90" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="currentColor" strokeWidth="5" className="text-slate-100" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="5"
          strokeDasharray={`${dash} ${circumference - dash}`}
          className={cn(
            "transition-[stroke-dasharray] duration-[400ms] motion-reduce:transition-none",
            tone === "healthy" && "text-emerald-500",
            tone === "warning" && "text-amber-500",
            tone === "critical" && "text-red-500",
          )}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <AnimatedValue
            value={value}
            suffix="%"
            className={cn("block font-semibold tabular-nums", size === "md" ? "text-lg sm:text-2xl" : "text-xl")}
          />
          <div className="text-[10px] font-medium text-muted-foreground sm:text-xs">{label}</div>
        </div>
      </div>
    </div>
  );
}
