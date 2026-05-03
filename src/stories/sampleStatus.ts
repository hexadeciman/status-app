import type { ServerStatus, ServerStatusPayload } from "@/types/status";

export const samplePayload: ServerStatusPayload = {
  timestamp: "2026-05-03T07:36:00Z",
  mode: {
    live: true,
    interval_seconds: 1,
  },
  ram: {
    used_gb: 1.2,
    total_gb: 3.7,
    available_gb: 2.5,
    used_percent: 33,
  },
  disk: {
    mount_point: "/",
    device: "/dev/mmcblk0p2",
    used_gb: 8.7,
    total_gb: 26.5,
    available_gb: 17.7,
    used_percent: 33,
  },
  cpu: {
    used_percent: 13,
  },
  mounted_drives: [
    {
      mount_point: "/",
      device: "/dev/mmcblk0p2",
      used_gb: 8.7,
      total_gb: 26.5,
      available_gb: 17.7,
      used_percent: 33,
    },
    {
      mount_point: "/boot/firmware",
      device: "/dev/mmcblk0p1",
      used_gb: 0.1,
      total_gb: 0.5,
      available_gb: 0.4,
      used_percent: 14,
    },
    {
      mount_point: "/media/server/external-drive",
      device: "/dev/sda1",
      used_gb: 848.7,
      total_gb: 931.5,
      available_gb: 82.7,
      used_percent: 91,
    },
  ],
};

export const sampleServer: ServerStatus = {
  config: {
    id: "sample-server",
    name: "Sample Server",
    host: "server.example.com",
    wsUrl: "wss://server.example.com/ws",
  },
  connection: "online",
  data: samplePayload,
  lastMessageAt: new Date(samplePayload.timestamp).getTime(),
  error: null,
  cpuHistory: [
    { time: "07:30", value: 8 },
    { time: "07:31", value: 15 },
    { time: "07:32", value: 11 },
    { time: "07:33", value: 18 },
    { time: "07:34", value: 13 },
  ],
};
