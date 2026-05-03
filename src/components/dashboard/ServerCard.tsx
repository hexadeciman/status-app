import { Server } from "lucide-react";
import { MetricTile } from "@/components/dashboard/MetricTile";
import { MountedDrivesTable } from "@/components/dashboard/MountedDrivesTable";
import { UsageTrend } from "@/components/dashboard/UsageTrend";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatTime } from "@/lib/utils";
import type { ServerStatus } from "@/types/status";

type ServerCardProps = {
  server: ServerStatus;
};

export function ServerCard({ server }: ServerCardProps) {
  const { data } = server;
  const isOnline = server.connection === "online";

  return (
    <Card className="overflow-hidden">
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-5 md:px-7">
        <div className="flex min-w-0 items-center gap-4">
          <span className={`h-3 w-3 shrink-0 rounded-full ${isOnline ? "bg-emerald-500" : "bg-slate-300"}`} />
          <Server className="h-8 w-8 shrink-0 text-slate-500" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold">{server.config.name}</h2>
              <Badge tone={isOnline ? "healthy" : "neutral"} className="h-7">
                {isOnline ? "Live" : server.connection}
              </Badge>
            </div>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              Updated {data ? formatTime(data.timestamp) : "waiting for data"}
            </p>
          </div>
        </div>
        <UsageTrend data={server.cpuHistory} />
      </div>

      {data ? (
        <div className="grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_minmax(360px,1.45fr)] md:p-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricTile title="CPU" value={data.cpu.used_percent} />
            <MetricTile
              title="RAM"
              value={data.ram.used_percent}
              usedGb={data.ram.used_gb}
              totalGb={data.ram.total_gb}
              availableGb={data.ram.available_gb}
            />
            <MetricTile
              title="Disk (/)"
              value={data.disk.used_percent}
              usedGb={data.disk.used_gb}
              totalGb={data.disk.total_gb}
              availableGb={data.disk.available_gb}
            />
          </div>
          <MountedDrivesTable drives={data.mounted_drives} />
        </div>
      ) : (
        <div className="grid min-h-56 place-items-center p-8 text-center text-muted-foreground">
          {server.error ?? "Connecting to live server metrics"}
        </div>
      )}
    </Card>
  );
}
