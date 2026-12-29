import { Server } from "lucide-react";
import { MetricTile } from "@/components/dashboard/MetricTile";
import { MountedDrivesTable } from "@/components/dashboard/MountedDrivesTable";
import { UsageTrend } from "@/components/dashboard/UsageTrend";
import { Card } from "@/components/ui/card";
import { getServerFreshness, formatReceivedAge } from "@/lib/status";
import type { ServerStatus } from "@/types/status";

type ServerCardProps = {
  server: ServerStatus;
  now?: number;
};

export function ServerCard({ server, now = Date.now() }: ServerCardProps) {
  const { data } = server;
  const freshness = getServerFreshness(server, now);

  return (
    <Card id={`server-${server.config.id}`} className="scroll-mt-6 overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-b border-border/70 px-5 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center">
            <Server className="h-5 w-5 text-slate-500" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="min-w-0 max-w-full break-words text-base font-semibold tracking-tight text-slate-900">{server.config.name}</h3>
            </div>
          </div>
        </div>
        <p
          className="pl-11 text-xs tabular-nums text-muted-foreground sm:pl-0"
          title={server.lastMessageAt !== null ? `Received ${new Date(server.lastMessageAt).toLocaleString(undefined, { timeZoneName: "short" })}` : "No metrics received yet"}
        >
          {formatReceivedAge(server.lastMessageAt, now)}
        </p>
      </div>

      {data && freshness !== "live" && (
        <p className="break-words border-b border-border/70 bg-slate-50/70 px-5 py-2 text-xs text-slate-600 sm:px-6">
          Last-known readings
          {server.connection === "error" && (
            <span> · {server.error ?? "Connection failed. Waiting for the server to reconnect."}</span>
          )}
        </p>
      )}

      {data ? (
        <div className="grid items-start gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-7">
          <div className="grid min-w-0 grid-cols-3 gap-x-3" role="group" aria-label={`${server.config.name} resource usage`}>
            <MetricTile title="CPU" value={data.cpu.used_percent}>
              {server.cpuHistory.length >= 2
                ? <UsageTrend data={server.cpuHistory} intervalSeconds={data.mode.interval_seconds} compact isLive={freshness === "live"} />
                : <p className="text-[11px] text-muted-foreground">Collecting history</p>}
            </MetricTile>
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
          <div className="min-w-0 border-t border-border/70 pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
            <MountedDrivesTable drives={data.mounted_drives} serverName={server.config.name} serverId={server.config.id} />
          </div>
        </div>
      ) : (
        <div className="grid min-h-36 place-items-center p-6 text-center text-sm text-muted-foreground">
          {server.error ?? "Connecting to live server metrics"}
        </div>
      )}
    </Card>
  );
}
