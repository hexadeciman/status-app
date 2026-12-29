import { useEffect, useId, useRef, useState } from "react";
import { Curve } from "recharts";

type UsageTrendProps = {
  data: Array<{ time: string; value: number }>;
  intervalSeconds?: number;
  compact?: boolean;
  isLive?: boolean;
};

type Sample = UsageTrendProps["data"][number];
type PlotPoint = { sample: Sample; x: number; y: number };

const WIDTH = 160;
const HEIGHT = 40;
const PADDING = 5;
const BASELINE = HEIGHT - PADDING;
const DURATION = 400;

function plot(data: UsageTrendProps["data"]): PlotPoint[] {
  return data.map((sample, index) => ({
    sample,
    x: PADDING + (index / Math.max(1, data.length - 1)) * (WIDTH - PADDING * 2),
    y: BASELINE - (Math.min(100, Math.max(0, sample.value)) / 100) * (HEIGHT - PADDING * 2),
  }));
}

export function UsageTrend({ data, intervalSeconds, compact = false, isLive = true }: UsageTrendProps) {
  const clipId = useId();
  const titleId = useId();
  const descriptionId = useId();
  const [points, setPoints] = useState(() => plot(data));
  const displayed = useRef(points);

  useEffect(() => {
    const target = plot(data);
    const previous = displayed.current;
    // The stream retains sample objects when it slices the rolling history.
    // Match those objects, not array indices (or minute-resolution time labels).
    const previousBySample = new Map(previous.map((point) => [point.sample, point]));
    const anchor = target.find((point) => previousBySample.has(point.sample));
    const commit = (next: PlotPoint[]) => {
      displayed.current = next;
      setPoints(next);
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (
      !anchor || data.length < 2 || reducedMotion.matches ||
      (previous.length === target.length && target.every((point, index) =>
        point.sample === previous[index].sample && point.x === previous[index].x && point.y === previous[index].y))
    ) {
      commit(target);
      return;
    }

    const shift = previousBySample.get(anchor.sample)!.x - anchor.x;
    const lastRetained = [...target].reverse().find((point) => previousBySample.has(point.sample))!;
    const entryShift = previousBySample.get(lastRetained.sample)!.x - lastRetained.x;
    const targetSamples = new Set(data);
    const transitions = [
      ...previous
        .filter((point) => !targetSamples.has(point.sample) && point.x >= PADDING)
        .map((point) => ({
          from: point,
          to: { ...point, x: point.x - shift },
        })),
      ...target.map((point) => ({
        from: previousBySample.get(point.sample) ?? { ...point, x: point.x + entryShift },
        to: point,
      })),
    ];
    const startedAt = performance.now();
    let frame: number;
    const animate = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / DURATION);
      // Resume from the currently displayed coordinates if an update interrupts us.
      if (progress === 1) {
        commit(target);
        return;
      }
      const eased = progress * progress * (3 - 2 * progress);
      commit(transitions.map(({ from, to }) => ({
        sample: to.sample,
        x: from.x + (to.x - from.x) * eased,
        y: from.y + (to.y - from.y) * eased,
      })));
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    const stopForReducedMotion = () => {
      if (!reducedMotion.matches) return;
      cancelAnimationFrame(frame);
      commit(target);
    };
    reducedMotion.addEventListener("change", stopForReducedMotion);
    return () => {
      cancelAnimationFrame(frame);
      reducedMotion.removeEventListener("change", stopForReducedMotion);
    };
  }, [data]);

  if (data.length < 2) return null;

  const seconds = intervalSeconds && Number.isFinite(intervalSeconds) && intervalSeconds > 0
    ? (data.length - 1) * intervalSeconds
    : undefined;
  const windowLabel = seconds === undefined
    ? "Recent samples"
    : seconds >= 60
      ? `Last ${Number((seconds / 60).toFixed(2))} min`
      : `Last ${Number(seconds.toFixed(2))} s`;
  const current = data[data.length - 1].value;
  const description = `Latest recorded CPU usage ${Number(current.toFixed(1))}%. ${windowLabel} of recorded samples. Fixed scale from 0 to 100%.`;

  return (
    <div className={`${compact ? "w-full" : "w-40"} min-w-0 max-w-full shrink text-slate-500`} title={description}>
      <div className={`flex flex-wrap items-baseline ${compact ? "justify-center" : "justify-between"} gap-x-2 text-[10px] leading-4`}>
        {!compact && <span className="font-medium text-slate-600">CPU history</span>}
        <span>{isLive ? windowLabel : "Recorded history"}</span>
      </div>
      <svg
        className={`block ${compact ? "h-7" : "h-10"} w-full`}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        role="img"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <title id={titleId}>CPU history — {Number(current.toFixed(1))}% latest usage</title>
        <desc id={descriptionId}>{description}</desc>
        <defs>
          <clipPath id={clipId}>
            <rect x={PADDING} width={WIDTH - PADDING * 2} height={HEIGHT} />
          </clipPath>
        </defs>
        <line x1={PADDING} x2={WIDTH - PADDING} y1={BASELINE} y2={BASELINE} stroke="currentColor" opacity={0.25} />
        <g clipPath={`url(#${clipId})`}>
          <Curve type="monotoneX" points={points} baseLine={BASELINE} fill="#d1fae5" stroke="none" />
          <Curve type="monotoneX" points={points} stroke="#10b981" fill="none" strokeWidth={2} />
        </g>
      </svg>
    </div>
  );
}
