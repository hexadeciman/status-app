import { useEffect, useId, useRef, useState } from "react";
import { Curve } from "recharts";

type UsageTrendProps = {
  data: Array<{ time: string; value: number }>;
};

type Sample = UsageTrendProps["data"][number];
type PlotPoint = { sample: Sample; x: number; y: number };

const WIDTH = 112;
const HEIGHT = 48;
const PADDING = 5;
const BASELINE = HEIGHT - PADDING;
const DURATION = 400;

function plot(data: UsageTrendProps["data"]): PlotPoint[] {
  const maximum = Math.max(1, ...data.map((sample) => sample.value));
  return data.map((sample, index) => ({
    sample,
    x: PADDING + (index / Math.max(1, data.length - 1)) * (WIDTH - PADDING * 2),
    y: BASELINE - (sample.value / maximum) * (HEIGHT - PADDING * 2),
  }));
}

export function UsageTrend({ data }: UsageTrendProps) {
  const clipId = useId();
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

    if (!anchor || data.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
    return () => cancelAnimationFrame(frame);
  }, [data]);

  if (data.length < 2) return null;

  return (
    <svg className="h-12 w-28 shrink-0" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <rect x={PADDING} width={WIDTH - PADDING * 2} height={HEIGHT} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <Curve type="monotoneX" points={points} baseLine={BASELINE} fill="#d1fae5" stroke="none" />
        <Curve type="monotoneX" points={points} stroke="#10b981" fill="none" strokeWidth={2} />
      </g>
    </svg>
  );
}
