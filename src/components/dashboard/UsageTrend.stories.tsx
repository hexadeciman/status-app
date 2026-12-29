import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { UsageTrend } from "./UsageTrend";

const values = [5, 9, 4, 4, 6, 7, 11, 6, 4, 5, 6, 5, 7, 5, 5, 5, 4, 6, 5, 7, 14, 60, 8, 5];
const history = values.map((value) => ({ time: "12:00", value }));

const meta = {
  title: "Status/UsageTrend",
  component: UsageTrend,
  args: { data: history },
} satisfies Meta<typeof UsageTrend>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Static: Story = {};

export const KnownInterval: Story = {
  args: { intervalSeconds: 5 },
};

export const LowUsage: Story = {
  args: { data: history.map((sample) => ({ ...sample, value: sample.value / 10 })) },
};

export const FullScale: Story = {
  args: { data: [0, 25, 50, 75, 100, 75, 50, 25, 0].map((value) => ({ time: "12:00", value })) },
};

export const NarrowContainer: Story = {
  render: (args) => <div className="flex w-28"><UsageTrend {...args} /></div>,
};

function StreamingTrend({ interval = 1000, growing = false }) {
  const [data, setData] = useState(() => growing ? history.slice(0, 2) : history);
  useEffect(() => {
    let index = 0;
    const timer = window.setInterval(() => {
      const sample = { time: "12:00", value: values[index++ % values.length] };
      setData((current) => [...current, sample].slice(-24));
    }, interval);
    return () => window.clearInterval(timer);
  }, [interval]);
  return <UsageTrend data={data} intervalSeconds={interval / 1000} />;
}

// A spike should travel left intact, including when it exits the history.
export const Streaming: Story = {
  render: () => <StreamingTrend />,
};

export const InterruptedTransitions: Story = {
  render: () => <StreamingTrend interval={200} />,
};

export const GrowingHistory: Story = {
  render: () => <StreamingTrend growing />,
};
