import { AnimatedValue } from "@/components/dashboard/AnimatedValue";
import { Gauge } from "@/components/dashboard/Gauge";
import { Card } from "@/components/ui/card";

type MetricTileProps = {
  title: string;
  value: number;
  usedGb?: number;
  totalGb?: number;
  availableGb?: number;
};

const gbFormat = {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
};

export function MetricTile({ title, value, usedGb, totalGb, availableGb }: MetricTileProps) {
  return (
    <Card className="flex min-h-48 flex-col items-center justify-between p-4 text-center">
      <h3 className="w-full text-left font-bold">{title}</h3>
      <Gauge value={value} />
      {usedGb !== undefined && totalGb !== undefined && availableGb !== undefined ? (
        <div className="text-sm">
          <div className="font-medium">
            <AnimatedValue value={usedGb} format={gbFormat} suffix=" GB" />
            <span> / </span>
            <AnimatedValue value={totalGb} format={gbFormat} suffix=" GB" />
          </div>
          <AnimatedValue
            value={availableGb}
            format={gbFormat}
            suffix=" GB available"
            className="mt-1 block text-muted-foreground"
          />
        </div>
      ) : (
        <div className="h-10" />
      )}
    </Card>
  );
}
