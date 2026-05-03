import type { Meta, StoryObj } from "@storybook/react";
import { Gauge } from "./Gauge";

const meta = {
  title: "Status/Gauge",
  component: Gauge,
} satisfies Meta<typeof Gauge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Healthy: Story = {
  args: {
    value: 33,
  },
};

export const Critical: Story = {
  args: {
    value: 92,
  },
};
