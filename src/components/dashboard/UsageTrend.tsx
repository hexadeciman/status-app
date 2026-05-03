import { Area, AreaChart, ResponsiveContainer } from "recharts";

type UsageTrendProps = {
  data: Array<{ time: string; value: number }>;
};

export function UsageTrend({ data }: UsageTrendProps) {
  if (data.length < 2) return null;

  return (
    <div className="h-12 w-28" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <Area type="monotone" dataKey="value" stroke="#10b981" fill="#d1fae5" strokeWidth={2} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
