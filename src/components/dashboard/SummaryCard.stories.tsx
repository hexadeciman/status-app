import { AlertTriangle, Server } from "lucide-react";
import type { Meta, StoryObj } from "@storybook/react";
import { SummaryCard } from "./SummaryCard";

const meta = {
  title: "Status/SummaryCard",
  component: SummaryCard,
} satisfies Meta<typeof SummaryCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Healthy: Story = {
  args: {
    icon: Server,
    value: 2,
    title: "Servers online",
    subtitle: "All systems operational",
  },
};

export const Warning: Story = {
  args: {
    icon: AlertTriangle,
    value: 1,
    title: "Critical storage warning",
    subtitle: "Requires attention",
    tone: "warning",
  },
};
