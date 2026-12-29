import type { DiskMetric, ServerStatus } from "@/types/status";

export const DASHBOARD_NOW = Date.parse("2026-05-03T07:36:24Z");

const hetznerRoot: DiskMetric = {
  mount_point: "/",
  device: "/dev/sda2",
  used_gb: 17.5,
  total_gb: 34,
  available_gb: 16.5,
  used_percent: 52,
};

const piRoot: DiskMetric = {
  mount_point: "/",
  device: "/dev/mmcblk0p2",
  used_gb: 12.6,
  total_gb: 26.5,
  available_gb: 13.9,
  used_percent: 48,
};

function history(values: number[]): ServerStatus["cpuHistory"] {
  return values.map((value, index) => ({
    time: new Date(DASHBOARD_NOW - (values.length - 1 - index) * 1000).toISOString().slice(11, 19),
    value,
  }));
}

export const dashboardServers: ServerStatus[] = [
  {
    config: {
      id: "hetzner",
      name: "Hetzner Server",
      host: "hetzner.example.com",
      wsUrl: "wss://hetzner.example.com/ws",
    },
    connection: "online",
    lastMessageAt: DASHBOARD_NOW,
    error: null,
    data: {
      timestamp: new Date(DASHBOARD_NOW).toISOString(),
      mode: { live: true, interval_seconds: 1 },
      cpu: { used_percent: 3 },
      ram: { used_gb: 1.2, total_gb: 3.7, available_gb: 2.5, used_percent: 32 },
      disk: hetznerRoot,
      mounted_drives: [hetznerRoot],
    },
    cpuHistory: history([2, 3, 2, 4, 3, 2, 3, 5, 4, 3, 2, 3, 2, 4, 6, 12, 45, 18, 5, 4, 2, 3, 4, 3]),
  },
  {
    config: {
      id: "raspberry-pi",
      name: "Raspberry Pi",
      host: "raspberrypi.local",
      wsUrl: "wss://raspberrypi.example.com/ws",
    },
    connection: "online",
    lastMessageAt: DASHBOARD_NOW,
    error: null,
    data: {
      timestamp: new Date(DASHBOARD_NOW).toISOString(),
      mode: { live: true, interval_seconds: 1 },
      cpu: { used_percent: 4 },
      ram: { used_gb: 1.3, total_gb: 3.7, available_gb: 2.4, used_percent: 35 },
      disk: piRoot,
      mounted_drives: [
        piRoot,
        {
          mount_point: "/boot/firmware",
          device: "/dev/mmcblk0p1",
          used_gb: 0.1,
          total_gb: 0.5,
          available_gb: 0.4,
          used_percent: 14,
        },
        {
          mount_point: "/media/pi/overben_HD",
          device: "/dev/sda1",
          used_gb: 787,
          total_gb: 931.5,
          available_gb: 144.5,
          used_percent: 84,
        },
      ],
    },
    cpuHistory: history([3, 4, 3, 5, 4, 3, 6, 4, 5, 9, 32, 14, 5, 4, 3, 5, 4, 6, 3, 4, 5, 3, 5, 4]),
  },
];

export function withExternalDriveUsage(usedPercent: number): ServerStatus[] {
  return dashboardServers.map((server) => ({
    ...server,
    data: server.data && {
      ...server.data,
      mounted_drives: server.data.mounted_drives.map((drive) => {
        if (drive.mount_point !== "/media/pi/overben_HD") return drive;
        const usedGb = Math.round(drive.total_gb * usedPercent) / 100;
        return {
          ...drive,
          used_percent: usedPercent,
          used_gb: usedGb,
          available_gb: Math.round((drive.total_gb - usedGb) * 10) / 10,
        };
      }),
    },
  }));
}
