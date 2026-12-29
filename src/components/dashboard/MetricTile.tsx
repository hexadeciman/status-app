import { AnimatedValue } from "@/components/dashboard/AnimatedValue";
import { Gauge } from "@/components/dashboard/Gauge";
import type { ReactNode } from "react";

type MetricTileProps = {
  title: string;
  value: number;
  usedGb?: number;
  totalGb?: number;
  availableGb?: number;
  children?: ReactNode;
};

const gbFormat = {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
};

export function MetricTile({ title, value, usedGb, totalGb, availableGb, children }: MetricTileProps) {
  return (
    <div className="flex min-w-0 flex-col items-center text-center">
      <span className="mb-2 text-sm font-medium text-slate-700">{title}</span>
      <div
        role="meter"
        aria-label={`${title} utilization`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.min(100, Math.max(0, value))}
        aria-valuetext={usedGb !== undefined && totalGb !== undefined ? `${value}% used, ${usedGb} of ${totalGb} GB` : `${value}% used`}
        className="w-full max-w-28"
      >
        <Gauge value={value} />
      </div>
      {usedGb !== undefined && totalGb !== undefined && (
        <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground sm:text-xs">
          <span className="block text-slate-700">
            <AnimatedValue value={usedGb} format={gbFormat} />
            <span className="hidden min-[360px]:inline">
              <span> / </span>
              <AnimatedValue value={totalGb} format={gbFormat} suffix=" GB" />
            </span>
            <span className="min-[360px]:hidden"> GB used</span>
          </span>
          {availableGb !== undefined && (
            <AnimatedValue value={availableGb} format={gbFormat} suffix=" GB free" className="mt-1 block" />
          )}
        </p>
      )}
      {children && <div className="mt-3 w-full max-w-32">{children}</div>}
    </div>
  );
}
