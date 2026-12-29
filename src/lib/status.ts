import type { ServerStatus } from "@/types/status";

export const WARNING_USAGE_PERCENT = 80;
export const CRITICAL_USAGE_PERCENT = 90;

export function getDriveId(serverId: string, mountPoint: string) {
  return `drive-${serverId}-${mountPoint}`;
}

export function getServerFreshness(server: ServerStatus, now: number) {
  if (server.connection !== "online") return server.connection;
  if (!server.data || server.lastMessageAt === null) return "connecting";
  const interval = server.data.mode.interval_seconds;
  // Periodic reporters can publish once a minute even when collection is faster.
  // Allow three minutes before excluding an otherwise connected server.
  const staleAfter = Math.max(180_000, (Number.isFinite(interval) && interval > 0 ? interval : 60) * 3000);
  return now - server.lastMessageAt > staleAfter ? "stale" : "live";
}

export function formatReceivedAge(receivedAt: number | null, now: number) {
  if (receivedAt === null) return "Waiting for first update";
  const seconds = Math.max(0, Math.floor((now - receivedAt) / 1000));
  if (seconds < 1) return "Received just now";
  if (seconds < 60) return `Received ${seconds}s ago`;
  if (seconds < 3600) return `Received ${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `Received ${Math.floor(seconds / 3600)}h ago`;
  return `Received ${Math.floor(seconds / 86400)}d ago`;
}
