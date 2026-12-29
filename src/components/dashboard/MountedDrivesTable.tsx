import type { DiskMetric } from "@/types/status";
import { cn, formatGb, usageTone } from "@/lib/utils";
import { getDriveId } from "@/lib/status";

type MountedDrivesTableProps = {
  drives: DiskMetric[];
  serverName?: string;
  serverId?: string;
};

export function MountedDrivesTable({ drives, serverName, serverId }: MountedDrivesTableProps) {
  return (
    <section className="min-w-0" aria-label={serverName ? `${serverName} storage` : "Storage"}>
      <h4 className="mb-3 flex items-baseline gap-2 text-sm font-medium text-slate-700">
        Storage
        <span className="text-xs font-normal text-slate-500">· {drives.length} {drives.length === 1 ? "drive" : "drives"}</span>
      </h4>
      <div role="table" aria-label={serverName ? `${serverName} mounted drive capacity` : "Mounted drive capacity"}>
        <div role="row" className="sr-only grid-cols-[minmax(0,1.35fr)_minmax(0,.8fr)_minmax(0,1fr)] gap-4 border-b border-slate-200/70 text-[11px] text-slate-500 sm:not-sr-only sm:grid sm:pb-2">
          <div role="columnheader">Volume</div>
          <div role="columnheader" className="text-right">Available</div>
          <div role="columnheader" className="text-right">Used</div>
        </div>
        <div role="rowgroup" className="divide-y divide-slate-100">
          {drives.map((drive) => {
            const tone = usageTone(drive.used_percent);
            return (
              <div
                role="row"
                id={serverId ? getDriveId(serverId, drive.mount_point) : undefined}
                tabIndex={-1}
                key={`${drive.mount_point}-${drive.device}`}
                className={cn(
                  "grid min-w-0 scroll-mt-8 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 py-3 outline-none focus-visible:ring-2 focus-visible:ring-slate-500 target:ring-2 target:ring-slate-400 target:ring-offset-2 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,.8fr)_minmax(0,1fr)]",
                  tone === "warning" && "-mx-2 rounded-lg bg-amber-50/70 px-2",
                  tone === "critical" && "-mx-2 rounded-lg bg-rose-50/70 px-2",
                )}
              >
                <div role="cell" className="min-w-0">
                  <div className="break-all text-xs font-medium leading-relaxed text-slate-800">{drive.mount_point}</div>
                  <div className="mt-0.5 break-all font-mono text-[10px] text-slate-500">{drive.device}</div>
                </div>
                <div role="cell" className="text-right text-xs tabular-nums">
                  <span className="font-medium text-slate-800">{formatGb(drive.available_gb)}<span className="sm:hidden"> free</span></span>
                  <span className="mt-0.5 block text-[10px] text-slate-500">of {formatGb(drive.total_gb)}</span>
                </div>
                <div role="cell" className="col-span-full min-w-0 sm:col-span-1" title={`${formatGb(drive.used_gb)} used of ${formatGb(drive.total_gb)}`}>
                  <div className="flex items-center justify-end gap-2">
                    <div
                      role="meter"
                      aria-label={`${drive.mount_point} storage utilization`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.min(100, Math.max(0, drive.used_percent))}
                      aria-valuetext={`${drive.used_percent}% used, ${formatGb(drive.used_gb)} of ${formatGb(drive.total_gb)}`}
                      className="h-1 flex-1 overflow-hidden rounded-full bg-slate-100 sm:max-w-20"
                    >
                      <div className={cn(
                        "h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none",
                        tone === "healthy" && "bg-emerald-500",
                        tone === "warning" && "bg-amber-500",
                        tone === "critical" && "bg-rose-500",
                      )} style={{ width: `${Math.min(100, Math.max(0, drive.used_percent))}%` }} />
                    </div>
                    <span className="w-8 shrink-0 text-right text-xs font-medium tabular-nums text-slate-700">{drive.used_percent}%</span>
                  </div>
                  {tone !== "healthy" && (
                    <span className={cn("mt-1 block text-right text-[10px] font-semibold", tone === "critical" ? "text-rose-700" : "text-amber-800")}>
                      {tone === "critical" ? "Critical" : "Warning"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {drives.length === 0 && (
            <div role="row">
              <div role="cell" aria-colspan={3} className="py-6 text-sm text-muted-foreground">No mounted drives reported.</div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
