import { useState } from "react";
import { Activity, AlertTriangle, ArrowDown, Check, Cpu, HardDrive, LayoutGrid, LogOut, MemoryStick, Rows3, Server } from "lucide-react";
import { SummaryCard } from "./SummaryCard";
import { ServerCard } from "./ServerCard";
import { CompactDashboard } from "./CompactDashboard";
import { useViewMode, type ViewMode } from "@/hooks/useViewMode";
import { Button } from "@/components/ui/button";
import { CRITICAL_USAGE_PERCENT, getDriveId, getServerFreshness, WARNING_USAGE_PERCENT } from "@/lib/status";
import { average, cn } from "@/lib/utils";
import type { ServerStatus } from "@/types/status";

type DashboardViewProps = {
  servers: ServerStatus[];
  now?: number;
  onSignOut: () => Promise<void>;
  initialViewMode?: ViewMode;
};

export function DashboardView({ servers, now = Date.now(), onSignOut, initialViewMode }: DashboardViewProps) {
  const [viewMode, selectViewMode] = useViewMode(initialViewMode);
  const compact = viewMode === "compact";
  const [signOutError, setSignOutError] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const live = servers.filter((server) => getServerFreshness(server, now) === "live");
  const unavailable = servers.filter((server) => getServerFreshness(server, now) !== "live");
  const storageAlerts = servers.flatMap((server) =>
    (server.data?.mounted_drives ?? [])
      .filter((drive) => drive.used_percent >= WARNING_USAGE_PERCENT)
      .map((drive) => ({ server, drive })),
  ).sort((a, b) => b.drive.used_percent - a.drive.used_percent);
  const criticalCount = storageAlerts.filter(({ drive }) => drive.used_percent >= CRITICAL_USAGE_PERCENT).length;
  const firstAlert = storageAlerts[0];
  const storageHref = firstAlert ? `#${encodeURIComponent(getDriveId(firstAlert.server.config.id, firstAlert.drive.mount_point))}` : undefined;
  const allLive = servers.length > 0 && live.length === servers.length;
  const waiting = servers.length > 0 && servers.every((server) => getServerFreshness(server, now) === "connecting");
  const summaryScope = live.length === servers.length ? "Across live servers" : `${live.length} of ${servers.length} servers reporting`;
  const hasData = servers.some((server) => server.data !== null);

  async function signOut() {
    setSigningOut(true);
    setSignOutError(false);
    try {
      await onSignOut();
    } catch {
      setSignOutError(true);
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <main id="main-content" className="min-h-screen px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-[1280px]">
        <header className={cn("flex flex-wrap items-center justify-between gap-3", compact ? "mb-4" : "mb-6")}>
          <div className="flex basis-full flex-wrap items-baseline gap-x-2.5 gap-y-1 lg:basis-auto lg:flex-1">
            <h1 className="text-2xl font-semibold tracking-tight">Status</h1>
            <span aria-hidden="true" className="hidden text-slate-400 sm:inline">&middot;</span>
            <p className="basis-full text-sm text-muted-foreground sm:basis-auto">Live infrastructure overview and resource usage</p>
          </div>
          <div className="flex w-full items-center justify-between gap-2 sm:gap-4 lg:w-auto">
            <div role="group" aria-label="View mode" className="inline-flex rounded-lg border border-border bg-slate-100/70 p-0.5">
              {([
                { mode: "cards", label: "Cards", icon: LayoutGrid },
                { mode: "compact", label: "Compact", icon: Rows3 },
              ] as const).map(({ mode, label, icon: Icon }) => (
                <button key={mode} type="button" aria-pressed={viewMode === mode} onClick={() => selectViewMode(mode)} className={cn(
                  "inline-flex min-h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500",
                  viewMode === mode ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:bg-white/50 hover:text-slate-900",
                )}>
                  <Icon className="hidden h-3.5 w-3.5 sm:block" aria-hidden="true" />{label}
                </button>
              ))}
            </div>
            <Button onClick={signOut} disabled={signingOut} variant="ghost" className="px-2.5 text-xs text-muted-foreground">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              {signingOut ? "Signing out…" : "Sign out"}
            </Button>
          </div>
        </header>

        {signOutError && <p role="alert" className="mb-4 text-sm text-red-700">Couldn’t sign out. Please try again.</p>}

        <section aria-label="Infrastructure summary" className={cn("grid grid-cols-2 md:grid-cols-4", compact ? "rounded-lg border border-border bg-white" : "gap-3 md:gap-4")}>
          <SummaryCard compact={compact} icon={Server} value={live.length} suffix={` / ${servers.length}`} title="Servers reporting" subtitle={allLive ? "All servers connected" : !servers.length ? "No servers configured" : waiting ? "Establishing connections" : `${unavailable.length} awaiting fresh data`} />
          <SummaryCard compact={compact} icon={Cpu} value={live.length ? average(live.map((server) => server.data!.cpu.used_percent)) : null} suffix="%" title="Average CPU" subtitle={summaryScope} />
          <SummaryCard compact={compact} icon={MemoryStick} value={live.length ? average(live.map((server) => server.data!.ram.used_percent)) : null} suffix="%" title="Average memory" subtitle={summaryScope} />
          <SummaryCard
            icon={storageAlerts.length ? AlertTriangle : HardDrive}
            value={hasData ? storageAlerts.length : null}
            title="Storage alerts"
            subtitle={criticalCount ? `${criticalCount} critical · review volumes` : storageAlerts.length ? "At least 80% used" : !hasData ? "Waiting for metrics" : allLive ? "All volumes below 80%" : "Based on last received data"}
            tone={criticalCount ? "critical" : storageAlerts.length ? "warning" : "healthy"}
            href={storageHref}
            compact={compact}
          />
        </section>

        <section aria-label="Attention summary" className="mt-4 space-y-2">
          {firstAlert && (
            <a href={storageHref} className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 ${criticalCount ? "border-red-200 bg-red-50/70 text-red-900" : "border-amber-200 bg-amber-50/70 text-amber-900"}`}>
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <span className="font-semibold">{criticalCount ? "Storage needs attention" : "Storage is filling up"}</span>
                <span className="mt-0.5 block text-xs leading-relaxed sm:ml-2 sm:mt-0 sm:inline sm:text-sm">
                  {firstAlert.server.config.name} · <span className="break-all">{firstAlert.drive.mount_point}</span> is {Math.round(firstAlert.drive.used_percent)}% used
                  {getServerFreshness(firstAlert.server, now) !== "live" ? " (last known)" : ""}.
                  {storageAlerts.length > 1 ? ` +${storageAlerts.length - 1} other ${storageAlerts.length === 2 ? "volume" : "volumes"}.` : ""}
                </span>
              </div>
              <span className="hidden shrink-0 items-center gap-1 text-xs font-semibold sm:flex">View storage <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" /></span>
            </a>
          )}
          {unavailable.length > 0 && !waiting && (
            <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
              <Activity className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p><strong className="font-semibold">{unavailable.length} {unavailable.length === 1 ? "server needs" : "servers need"} a fresh update.</strong> Last-known readings are shown below and excluded from CPU and memory averages.</p>
            </div>
          )}
          {allLive && !storageAlerts.length && (
            <div className="flex items-center gap-2 px-1 py-1 text-xs text-emerald-800">
              <Check className="h-4 w-4" aria-hidden="true" /> All servers reporting. No storage alerts.
            </div>
          )}
        </section>

        <section aria-labelledby="servers-heading" className="mt-5">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 id="servers-heading" className="flex items-center gap-2 text-sm font-semibold">Servers <span className="rounded-md bg-slate-200/60 px-1.5 py-0.5 text-xs text-slate-600">{servers.length}</span></h2>
          </div>
          <div className="space-y-4">
            {servers.length > 0 && (compact
              ? <CompactDashboard servers={servers} now={now} />
              : servers.map((server) => <ServerCard key={server.config.id} server={server} now={now} />))}
            {!servers.length && (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                <Server className="mx-auto mb-3 h-7 w-7 text-slate-400" aria-hidden="true" />
                <h3 className="font-semibold">No servers configured</h3>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">Add your server connections to the app configuration to start receiving live metrics.</p>
              </div>
            )}
          </div>
        </section>
        <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] leading-relaxed text-muted-foreground">
          <span>Metrics refresh automatically · Times reflect receipt on this device</span>
          <span>Storage: warning ≥80% · critical ≥90%</span>
        </footer>
      </div>
    </main>
  );
}
