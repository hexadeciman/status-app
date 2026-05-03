import type { Meta, StoryObj } from "@storybook/react";
import { sampleServer } from "@/stories/sampleStatus";
import { ServerCard } from "./ServerCard";

const meta = {
  title: "Status/ServerCard",
  component: ServerCard,
  parameters: {
    layout: "fullscreen",
  },
  decorators: [
    (Story) => (
      <div className="bg-background p-5 md:p-10">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof ServerCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Live: Story = {
  args: {
    server: sampleServer,
  },
};

export const Connecting: Story = {
  args: {
    server: {
      ...sampleServer,
      connection: "connecting",
      data: null,
      lastMessageAt: null,
    },
  },
};
