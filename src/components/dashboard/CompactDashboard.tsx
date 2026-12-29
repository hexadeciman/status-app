import { useId, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown } from "lucide-react";
import { formatReceivedAge, getDriveId, getServerFreshness } from "@/lib/status";
import { cn, formatGb, usageTone } from "@/lib/utils";
import type { ServerStatus } from "@/types/status";

type SortKey = "name" | "cpu" | "ram" | "disk";
const headings: Array<{ key: SortKey; label: string }> = [
  { key: "cpu", label: "CPU" },
  { key: "ram", label: "Memory" },
  { key: "disk", label: "Root disk" },
];
const cell = "min-w-0 lg:px-4 lg:py-3";
const numeric = `${cell} font-mono text-xs tabular-nums lg:text-right`;
const mobileLabel = "mb-1 block font-sans text-[10px] font-normal text-slate-500 lg:hidden";
const capacityCell = `${numeric} mt-3 bg-slate-50/80 px-2 py-2 lg:mt-0 lg:bg-transparent lg:px-4 lg:py-3`;

function reading(server: ServerStatus, key: SortKey) {
  if (key === "name") return server.config.name;
  return server.data?.[key].used_percent ?? null;
}

export function CompactDashboard({ servers, now }: { servers: ServerStatus[]; now: number }) {
  const sortId = useId();
  const [sort, setSort] = useState<{ key: SortKey; descending: boolean }>({ key: "name", descending: false });
  const sorted = [...servers].sort((a, b) => {
    const left = reading(a, sort.key);
    const right = reading(b, sort.key);
    if (left === null) return right === null ? 0 : 1;
    if (right === null) return -1;
    const comparison = typeof left === "string" && typeof right === "string"
      ? left.localeCompare(right)
      : Number(left) - Number(right);
    return sort.descending ? -comparison : comparison;
  });
  const volumes = servers.flatMap((server) =>
    (server.data?.mounted_drives ?? []).map((drive) => ({ server, drive })),
  ).sort((a, b) => b.drive.used_percent - a.drive.used_percent);

  function sortButton(key: SortKey, label: string) {
    const active = sort.key === key;
    const Icon = active && !sort.descending ? ArrowUp : ArrowDown;
    return (
      <button
        type="button"
        onClick={() => setSort({ key, descending: active ? !sort.descending : key !== "name" })}
        className={cn("inline-flex min-h-8 items-center gap-1.5 rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500", active ? "text-slate-900" : "text-slate-600 hover:text-slate-900")}
        aria-label={`Sort by ${label.toLowerCase()}`}
      >
        {label}<Icon className={cn("h-3 w-3", !active && "opacity-40")} aria-hidden="true" />
      </button>
    );
  }
  function sortDirection(key: SortKey) {
    return sort.key === key ? sort.descending ? "descending" as const : "ascending" as const : undefined;
  }

  return (
    <div className="space-y-5">
      <div>
        <div className="mb-2 flex items-center justify-between gap-3 text-xs lg:hidden">
          <label htmlFor={sortId} className="text-slate-600">Sort servers</label>
          <div className="relative max-w-[70%]">
            <select
            id={sortId}
            value={`${sort.key}:${sort.descending ? "desc" : "asc"}`}
            onChange={(event) => {
              const [key, direction] = event.target.value.split(":");
              setSort({ key: key as SortKey, descending: direction === "desc" });
            }}
            className="min-h-9 w-full appearance-none rounded-md border border-border bg-white pl-3 pr-9 text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
          >
            <option value="name:asc">Name · A–Z</option>
            <option value="name:desc">Name · Z–A</option>
            {headings.flatMap(({ key, label }) => [
              <option key={`${key}:desc`} value={`${key}:desc`}>{label} · highest first</option>,
              <option key={`${key}:asc`} value={`${key}:asc`}>{label} · lowest first</option>,
            ])}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
          </div>
        </div>
        <div className="overflow-hidden rounded-lg border border-border bg-white">
          <table role="table" className="block w-full border-collapse text-left text-xs lg:table">
            <caption className="sr-only">Server metrics. Unavailable metrics sort last.</caption>
            <thead role="rowgroup" className="hidden border-b border-border bg-slate-50 text-[11px] font-medium text-slate-600 lg:table-header-group">
              <tr role="row">
                <th scope="col" role="columnheader" aria-sort={sortDirection("name")} className="px-3 py-1">{sortButton("name", "Server")}</th>
                {headings.map(({ key, label }) => <th key={key} scope="col" role="columnheader" aria-sort={sortDirection(key)} className="px-3 py-1 text-right">{sortButton(key, label)}</th>)}
                <th scope="col" role="columnheader" className={`${cell} text-right`}>Last received</th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="block divide-y divide-slate-100 lg:table-row-group">
              {sorted.map((server) => {
                const { data } = server;
                const freshness = getServerFreshness(server, now);
                return (
                  <tr role="row" key={server.config.id} id={`server-${server.config.id}`} className="grid grid-cols-3 items-start gap-x-3 gap-y-3 p-3 align-middle hover:bg-slate-50/70 sm:p-4 lg:table-row lg:p-0">
                    <th scope="row" role="rowheader" className={`${cell} order-1 col-span-2 font-normal lg:max-w-64`}>
                      <div className="break-words text-sm font-semibold text-slate-900">{server.config.name}</div>
                      <div className="mt-0.5 break-all font-mono text-[10px] text-slate-500 lg:text-[11px]">{server.config.host}</div>
                      {server.error && <p className="mt-1 break-words text-[11px] text-red-700">{server.error}</p>}
                    </th>
                    <td role="cell" className={`${numeric} order-3`}>
                      <span className={mobileLabel}>CPU</span>{data ? `${data.cpu.used_percent}%` : "—"}
                    </td>
                    <td role="cell" className={`${numeric} order-4`}>
                      <span className={mobileLabel}>Memory</span>
                      {data ? <><span>{data.ram.used_percent}%</span><span className="mt-1 block text-[10px] text-slate-500">{data.ram.used_gb.toFixed(1)} / {formatGb(data.ram.total_gb)}</span></> : "—"}
                    </td>
                    <td role="cell" className={`${numeric} order-5`}>
                      <span className={mobileLabel}>Root disk</span>
                      {data ? <><span>{data.disk.used_percent}%</span><span className="mt-1 block text-[10px] text-slate-500">{data.disk.used_gb.toFixed(1)} / {formatGb(data.disk.total_gb)}</span></> : "—"}
                    </td>
                    <td role="cell" className={`${cell} order-2 text-right text-[10px] text-slate-600 lg:text-xs`} title={server.lastMessageAt !== null ? new Date(server.lastMessageAt).toLocaleString(undefined, { timeZoneName: "short" }) : undefined}>
                      {server.lastMessageAt !== null
                        ? <time dateTime={new Date(server.lastMessageAt).toISOString()}>{formatReceivedAge(server.lastMessageAt, now)}</time>
                        : <span>Waiting for data</span>}
                      {data && freshness !== "live" && <span className="mt-1 block text-[10px] text-amber-800">Last-known data</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <section aria-labelledby="volumes-heading">
        <div className="mb-2 flex items-center justify-between gap-3">
          <h3 id="volumes-heading" className="text-sm font-semibold">Volumes <span className="ml-1 text-xs font-normal text-slate-600">{volumes.length}</span></h3>
          <span className="text-[11px] text-slate-600">Highest usage first</span>
        </div>
        <div className="overflow-hidden rounded-lg border border-border bg-white">
          <table role="table" className="block w-full border-collapse text-left text-xs lg:table">
            <caption className="sr-only">Mounted volumes, highest utilization first. All capacities in gigabytes.</caption>
            <thead role="rowgroup" className="hidden border-b border-border bg-slate-50 text-[11px] font-medium text-slate-600 lg:table-header-group">
              <tr role="row">
                <th scope="col" role="columnheader" className={cell}>Volume / device</th>
                <th scope="col" role="columnheader" className={cell}>Server</th>
                <th scope="col" role="columnheader" className={`${cell} text-right`}>Used</th>
                <th scope="col" role="columnheader" className={`${cell} text-right`}>Available</th>
                <th scope="col" role="columnheader" className={`${cell} text-right`}>Total</th>
                <th scope="col" role="columnheader" className={`${cell} text-right`}>Usage / status</th>
              </tr>
            </thead>
            <tbody role="rowgroup" className="block divide-y divide-slate-100 lg:table-row-group">
              {volumes.map(({ server, drive }) => {
                const tone = usageTone(drive.used_percent);
                return (
                  <tr role="row" key={getDriveId(server.config.id, drive.mount_point)} id={getDriveId(server.config.id, drive.mount_point)} tabIndex={-1} className={cn(
                    "grid scroll-mt-8 grid-cols-3 items-start p-3 align-middle outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-500 target:bg-slate-100 sm:p-4 lg:table-row lg:p-0",
                    tone === "warning" && "bg-amber-50/60",
                    tone === "critical" && "bg-rose-50/60",
                  )}>
                    <th scope="row" role="rowheader" className={`${cell} order-1 col-span-2 pr-2 font-medium lg:max-w-72`}>
                      <span className="mb-1 block break-words font-sans text-[11px] text-slate-600 lg:hidden">
                        {server.config.name}
                        {getServerFreshness(server, now) !== "live" && <span className="ml-1 text-[10px] font-normal">· Last known</span>}
                      </span>
                      <span className="block break-all font-mono leading-relaxed">{drive.mount_point}</span>
                      <span className="mt-0.5 block break-all font-mono text-[10px] font-normal text-slate-500">{drive.device}</span>
                    </th>
                    <td role="cell" className={`${cell} hidden break-words text-xs text-slate-600 lg:table-cell`}>
                      {server.config.name}
                      {getServerFreshness(server, now) !== "live" && <span className="ml-1 text-[10px] text-slate-500 lg:ml-0 lg:mt-0.5 lg:block">· Last known</span>}
                    </td>
                    <td role="cell" className={`${capacityCell} order-3 rounded-l-md border-r border-slate-200/60 lg:rounded-none lg:border-0`}><span className={mobileLabel}>Used</span>{formatGb(drive.used_gb)}</td>
                    <td role="cell" className={`${capacityCell} order-4 border-r border-slate-200/60 lg:border-0`}><span className={mobileLabel}>Available</span>{formatGb(drive.available_gb)}</td>
                    <td role="cell" className={`${capacityCell} order-5 rounded-r-md lg:rounded-none`}><span className={mobileLabel}>Total</span>{formatGb(drive.total_gb)}</td>
                    <td role="cell" className={`${numeric} order-2 pl-2 text-right`}>
                      <span className="sr-only lg:hidden">Usage </span>
                      <span className="text-base font-medium lg:text-xs lg:font-normal">{drive.used_percent}%</span>
                      <span className={cn("mt-0.5 font-sans text-[10px] font-medium", tone === "warning" ? "block text-amber-800" : tone === "critical" ? "block text-rose-700" : "hidden text-slate-500 lg:block")}>{tone === "healthy" ? "Normal" : tone === "warning" ? "Warning" : "Critical"}</span>
                      <div aria-hidden="true" className="ml-auto mt-2 h-1 w-16 max-w-full overflow-hidden rounded-full bg-slate-200/70 lg:hidden">
                        <div className={cn("h-full rounded-full", tone === "warning" ? "bg-amber-500" : tone === "critical" ? "bg-rose-500" : "bg-emerald-500")} style={{ width: `${Math.min(100, Math.max(0, drive.used_percent))}%` }} />
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!volumes.length && <tr role="row" className="block lg:table-row"><td role="cell" colSpan={6} className="block px-4 py-6 text-slate-500 lg:table-cell">No mounted volumes reported.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
