import { ChevronRight } from "lucide-react";
import type { DiskMetric } from "@/types/status";
import { cn, formatGb, usageTone } from "@/lib/utils";

type MountedDrivesTableProps = {
  drives: DiskMetric[];
};

export function MountedDrivesTable({ drives }: MountedDrivesTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className="border-b border-border px-4 py-3 font-bold">Mounted Drives</div>
      <div className="hidden grid-cols-[1.2fr_1.1fr_.6fr_.6fr_.8fr] gap-4 border-b border-border px-4 py-2 text-sm font-medium text-muted-foreground md:grid">
        <div>Mount Point</div>
        <div>Device</div>
        <div>Used</div>
        <div>Total</div>
        <div>Usage</div>
      </div>
      <div className="divide-y divide-border">
        {drives.map((drive) => {
          const tone = usageTone(drive.used_percent);
          return (
            <div
              className="grid grid-cols-[1fr_auto] gap-3 px-4 py-3 text-sm md:grid-cols-[1.2fr_1.1fr_.6fr_.6fr_.8fr] md:items-center md:gap-4"
              key={`${drive.mount_point}-${drive.device}`}
            >
              <div className="min-w-0">
                <div className="truncate font-medium">{drive.mount_point}</div>
                <div className="mt-1 truncate text-muted-foreground md:hidden">{drive.device}</div>
              </div>
              <div className="hidden truncate md:block">{drive.device}</div>
              <div className="hidden md:block">{formatGb(drive.used_gb)}</div>
              <div>{formatGb(drive.total_gb)}</div>
              <div className="col-span-2 flex items-center gap-3 md:col-span-1">
                <div className="h-2 w-full min-w-20 rounded-full bg-slate-100">
                  <div
                    className={cn(
                      "h-2 rounded-full transition-all duration-500",
                      tone === "healthy" && "bg-emerald-500",
                      tone === "warning" && "bg-amber-500",
                      tone === "critical" && "bg-red-500",
                    )}
                    style={{ width: `${Math.min(100, Math.max(1, drive.used_percent))}%` }}
                  />
                </div>
                <span
                  className={cn(
                    "w-11 text-right font-semibold",
                    tone === "healthy" && "text-emerald-600",
                    tone === "warning" && "text-amber-600",
                    tone === "critical" && "text-red-600",
                  )}
                >
                  {drive.used_percent}%
                </span>
                <ChevronRight className="h-4 w-4 text-muted-foreground md:hidden" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
