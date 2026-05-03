export type ServerConfig = {
  id: string;
  name: string;
  host: string;
  wsUrl: string;
};

export type UsageMetric = {
  used_gb: number;
  total_gb: number;
  available_gb: number;
  used_percent: number;
};

export type DiskMetric = UsageMetric & {
  mount_point: string;
  device: string;
};

export type ServerStatusPayload = {
  timestamp: string;
  mode: {
    live: boolean;
    interval_seconds: number;
  };
  ram: UsageMetric;
  disk: DiskMetric;
  cpu: {
    used_percent: number;
  };
  mounted_drives: DiskMetric[];
};

export type ConnectionState = "connecting" | "online" | "offline" | "error";

export type ServerStatus = {
  config: ServerConfig;
  connection: ConnectionState;
  data: ServerStatusPayload | null;
  lastMessageAt: number | null;
  error: string | null;
  cpuHistory: Array<{ time: string; value: number }>;
};
