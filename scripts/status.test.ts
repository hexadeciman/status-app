import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatReceivedAge, getServerFreshness } from "../src/lib/status.ts";
import type { ServerStatus } from "../src/types/status.ts";

const receivedAt = Date.UTC(2026, 0, 1);

function server(overrides: Partial<ServerStatus> = {}, interval = 1): ServerStatus {
  const disk = { used_gb: 20, total_gb: 100, available_gb: 80, used_percent: 20, mount_point: "/", device: "/dev/sda" };
  return {
    config: { id: "test", name: "Test", host: "localhost", wsUrl: "ws://localhost" },
    connection: "online",
    lastMessageAt: receivedAt,
    error: null,
    cpuHistory: [],
    data: {
      timestamp: new Date(receivedAt).toISOString(),
      mode: { live: true, interval_seconds: interval },
      cpu: { used_percent: 20 },
      ram: disk,
      disk,
      mounted_drives: [disk],
    },
    ...overrides,
  };
}

describe("getServerFreshness", () => {
  it("allows minute-spaced reports even when collection advertises a one-second cadence", () => {
    const status = server();
    for (const age of [0, 10_001, 59_999, 60_000, 120_000, 180_000]) {
      assert.equal(getServerFreshness(status, receivedAt + age), "live", `age ${age}ms`);
    }
    assert.equal(getServerFreshness(status, receivedAt + 180_001), "stale");
  });

  it("allows three expected updates at a sixty-second cadence", () => {
    const status = server({}, 60);
    for (const age of [10_001, 60_000, 120_000, 179_999, 180_000]) {
      assert.equal(getServerFreshness(status, receivedAt + age), "live", `age ${age}ms`);
    }
    assert.equal(getServerFreshness(status, receivedAt + 180_001), "stale");
  });

  it("continues reporting through successive minute-spaced updates in periodic collection mode", () => {
    const status = server({}, 60);
    status.data!.mode.live = false;
    for (let minute = 0; minute < 10; minute++) {
      status.lastMessageAt = receivedAt + minute * 60_000;
      assert.equal(getServerFreshness(status, status.lastMessageAt + 59_999), "live");
    }
  });

  it("honors slower reporting intervals beyond the minimum grace period", () => {
    const status = server({}, 120);
    assert.equal(getServerFreshness(status, receivedAt + 360_000), "live");
    assert.equal(getServerFreshness(status, receivedAt + 360_001), "stale");
  });

  for (const connection of ["offline", "error", "connecting"] as const) {
    it(`preserves ${connection} regardless of cached data freshness`, () => {
      for (const age of [0, 600_000]) {
        assert.equal(getServerFreshness(server({ connection }), receivedAt + age), connection);
        assert.equal(
          getServerFreshness(server({ connection, data: null, lastMessageAt: null }), receivedAt + age),
          connection,
        );
      }
    });
  }

  it("treats an open connection as connecting until data and a receipt time exist", () => {
    for (const overrides of [
      { data: null, lastMessageAt: null },
      { data: null },
      { lastMessageAt: null },
    ]) {
      assert.equal(getServerFreshness(server(overrides), receivedAt), "connecting");
    }
    assert.equal(getServerFreshness(server({ lastMessageAt: 0 }), 0), "live");
  });

  it("uses local receipt time even when the payload clock is wrong or unreadable", () => {
    for (const timestamp of ["1970-01-01T00:00:00Z", "2099-01-01T00:00:00Z", "invalid"]) {
      const status = server();
      status.data!.timestamp = timestamp;
      assert.equal(getServerFreshness(status, receivedAt), "live", timestamp);
      assert.equal(getServerFreshness(status, receivedAt + 180_001), "stale", timestamp);
    }
  });

  for (const interval of [0, -1, NaN, Infinity, -Infinity, undefined, null, "60"]) {
    it(`falls back to three minutes for invalid interval ${String(interval)}`, () => {
      // Malformed JSON values can reach the helper despite the declared payload type.
      const status = server();
      status.data!.mode.interval_seconds = interval as number;
      assert.equal(getServerFreshness(status, receivedAt + 180_000), "live");
      assert.equal(getServerFreshness(status, receivedAt + 180_001), "stale");
    });
  }
});

describe("formatReceivedAge", () => {
  it("distinguishes absent receipt times from the Unix epoch", () => {
    assert.equal(formatReceivedAge(null, receivedAt), "Waiting for first update");
    assert.equal(formatReceivedAge(0, 1_000), "Received 1s ago");
  });

  it("clamps future receipt times and formats elapsed units at their boundaries", () => {
    const cases: Array<[number, string]> = [
      [-60_000, "Received just now"],
      [0, "Received just now"],
      [999, "Received just now"],
      [1_000, "Received 1s ago"],
      [59_999, "Received 59s ago"],
      [60_000, "Received 1m ago"],
      [3_599_999, "Received 59m ago"],
      [3_600_000, "Received 1h ago"],
      [86_399_999, "Received 23h ago"],
      [86_400_000, "Received 1d ago"],
      [259_200_000, "Received 3d ago"],
    ];
    for (const [age, expected] of cases) {
      assert.equal(formatReceivedAge(receivedAt, receivedAt + age), expected, `age ${age}ms`);
    }
  });
});
