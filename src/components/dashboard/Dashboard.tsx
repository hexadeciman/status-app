import type { Session } from "@supabase/supabase-js";
import { AlertTriangle, Cpu, HardDrive, LogOut, MemoryStick, Server } from "lucide-react";
import { SummaryCard } from "@/components/dashboard/SummaryCard";
import { ServerCard } from "@/components/dashboard/ServerCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CRITICAL_USAGE_PERCENT } from "@/constants";
import { useServerStreams } from "@/hooks/useServerStreams";
import { average, formatTime } from "@/lib/utils";
import type { ServerStatusPayload } from "@/types/status";

type DashboardProps = {
  session: Session;
  onSignOut: () => Promise<void>;
};

export function Dashboard({ session, onSignOut }: DashboardProps) {
  const { servers, hasLiveConnection } = useServerStreams(session);
  const payloads = servers
    .map((server) => server.data)
    .filter((payload): payload is ServerStatusPayload => Boolean(payload));
  const latestTimestamp = Math.max(...servers.map((server) => server.lastMessageAt ?? 0));
  const onlineCount = servers.filter((server) => server.connection === "online").length;
  const avgCpu = average(payloads.map((payload) => payload.cpu.used_percent));
  const avgRam = average(payloads.map((payload) => payload.ram.used_percent));
  const criticalStorage = payloads.reduce(
    (count, payload) =>
      count + payload.mounted_drives.filter((drive) => drive.used_percent >= CRITICAL_USAGE_PERCENT).length,
    0,
  );

  return (
    <main className="min-h-screen px-5 py-7 md:px-10 md:py-10">
      <div className="mx-auto max-w-[1800px]">
        <header className="mb-7 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-normal md:text-3xl">Status</h1>
            <p className="mt-2 text-lg text-muted-foreground md:text-base">
              Live infrastructure overview and resource usage
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-muted-foreground md:hidden">
              <span className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                WebSocket connected
              </span>
              <span>Updated every minute</span>
            </div>
          </div>
          <div className="flex items-center justify-between gap-4 md:justify-end">
            <div className="hidden text-sm text-muted-foreground md:block">
              Last updated: {latestTimestamp ? formatTime(latestTimestamp) : "waiting"}
            </div>
            <Badge tone={hasLiveConnection ? "healthy" : "neutral"}>
              <span className="h-2.5 w-2.5 rounded-full bg-current" />
              {hasLiveConnection ? "Live" : "Offline"}
            </Badge>
            <Button aria-label="Sign out" onClick={onSignOut} size="icon" variant="ghost">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        <section className="mb-6 -mx-5 flex gap-4 overflow-x-auto px-5 pb-3 scrollbar-none md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0">
          <SummaryCard
            icon={Server}
            value={onlineCount}
            title="Servers online"
            subtitle={onlineCount === servers.length ? "All systems operational" : "Some systems unavailable"}
          />
          <SummaryCard icon={Cpu} value={avgCpu} suffix="%" title="Avg. CPU usage" subtitle="Across all servers" />
          <SummaryCard icon={MemoryStick} value={avgRam} suffix="%" title="Avg. RAM usage" subtitle="Across all servers" />
          <SummaryCard
            icon={criticalStorage ? AlertTriangle : HardDrive}
            value={criticalStorage}
            title="Critical storage warning"
            subtitle={criticalStorage ? "Requires attention" : "No critical volumes"}
            tone={criticalStorage ? "warning" : "healthy"}
          />
        </section>

        <section className="space-y-6">
          {servers.map((server) => (
            <ServerCard key={server.config.id} server={server} />
          ))}
        </section>
      </div>
    </main>
  );
}
