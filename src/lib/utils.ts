import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatGb(value: number) {
  return `${value.toFixed(value >= 10 ? 1 : 1)} GB`;
}

export function formatTime(value: string | number | null | undefined) {
  if (!value) return "Never";
  const date = typeof value === "number" ? new Date(value) : new Date(value);
  return new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

export function usageTone(percent: number) {
  if (percent >= 90) return "critical";
  if (percent >= 80) return "warning";
  return "healthy";
}

export function average(values: number[]) {
  if (!values.length) return 0;
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}
