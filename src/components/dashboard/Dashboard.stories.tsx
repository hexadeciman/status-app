import { useEffect, useState, type ComponentProps } from "react";
import type { Meta, StoryObj } from "@storybook/react";
import { fn } from "@storybook/test";
import { Button } from "@/components/ui/button";
import { DASHBOARD_NOW, dashboardServers, withExternalDriveUsage } from "@/stories/dashboardFixtures";
import { DashboardView } from "./DashboardView";

const meta = {
  title: "Status/Dashboard",
  component: DashboardView,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    servers: dashboardServers,
    now: DASHBOARD_NOW,
    onSignOut: fn(async () => {}),
    initialViewMode: "cards",
  },
  argTypes: {
    now: { control: false },
    onSignOut: { control: false },
  },
} satisfies Meta<typeof DashboardView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Overview: Story = {};

export const Compact: Story = {
  args: { initialViewMode: "compact" },
};

export const SavedPreference: Story = {
  args: { initialViewMode: undefined },
};

export const AllHealthy: Story = {
  args: { servers: withExternalDriveUsage(62) },
};

const staleAt = DASHBOARD_NOW - 5 * 60 * 1000;
const staleServers = dashboardServers.map((server, index) =>
  index === 0 ? server : {
    ...server,
    lastMessageAt: staleAt,
    data: server.data && { ...server.data, timestamp: new Date(staleAt).toISOString() },
  },
);

export const StaleServer: Story = {
  args: { servers: staleServers },
};

export const OfflineServer: Story = {
  args: {
    servers: staleServers.map((server, index) =>
      index === 0 ? server : {
        ...server,
        connection: "offline",
        error: "Connection lost. Reconnecting…",
        data: server.data && { ...server.data, mode: { ...server.data.mode, live: false } },
      },
    ),
  },
};

export const Connecting: Story = {
  args: {
    servers: dashboardServers.map((server) => ({
      ...server,
      connection: "connecting",
      data: null,
      lastMessageAt: null,
      cpuHistory: [],
    })),
  },
};

export const NoServers: Story = {
  args: { servers: [] },
};

export const CriticalStorage: Story = {
  args: { servers: withExternalDriveUsage(96) },
};

const cpuSamples = [
  [3, 5, 8, 4, 6, 11, 7, 4, 3, 6, 9, 5],
  [4, 7, 5, 9, 13, 8, 6, 4, 8, 12, 7, 5],
];

function StreamingPreview(args: ComponentProps<typeof DashboardView>) {
  const [running, setRunning] = useState(true);
  const [frame, setFrame] = useState(() => ({
    servers: args.servers,
    now: args.now ?? DASHBOARD_NOW,
    tick: 0,
  }));

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setFrame((previous) => {
        const tick = previous.tick + 1;
        const now = previous.now + 1000;
        const timestamp = new Date(now).toISOString();
        return {
          tick,
          now,
          servers: previous.servers.map((server, index) => {
            const samples = cpuSamples[index % cpuSamples.length];
            const value = samples[tick % samples.length];
            return {
              ...server,
              lastMessageAt: now,
              data: server.data && {
                ...server.data,
                timestamp,
                cpu: { used_percent: value },
              },
              // Preserve retained sample objects so the sparkline can animate their movement.
              cpuHistory: [...server.cpuHistory, { time: timestamp.slice(11, 19), value }].slice(-24),
            };
          }),
        };
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-3 border-b border-border bg-card px-5 py-3 text-sm md:px-10">
        <span className="text-muted-foreground">Simulated telemetry · 1 second interval</span>
        <Button variant="outline" onClick={() => setRunning((value) => !value)}>
          {running ? "Pause stream" : "Resume stream"}
        </Button>
        <Button
          variant="ghost"
          onClick={() => setFrame({ servers: args.servers, now: args.now ?? DASHBOARD_NOW, tick: 0 })}
        >
          Reset
        </Button>
      </div>
      <DashboardView {...args} servers={frame.servers} now={frame.now} />
    </>
  );
}

export const Streaming: Story = {
  parameters: { controls: { disable: true } },
  render: (args) => <StreamingPreview {...args} />,
};
