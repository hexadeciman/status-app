import NumberFlow, { NumberFlowGroup, type Format } from "@number-flow/react";

type AnimatedValueProps = {
  value: number;
  className?: string;
  format?: Format;
  prefix?: string;
  suffix?: string;
};

export function AnimatedValue({ value, className, format, prefix, suffix }: AnimatedValueProps) {
  return (
    <NumberFlowGroup>
      <NumberFlow className={className} value={value} format={format} prefix={prefix} suffix={suffix} />
    </NumberFlowGroup>
  );
}
