import { useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { SERVER_CONFIGS } from "@/constants";
import type { ServerStatus, ServerStatusPayload } from "@/types/status";

const MAX_HISTORY_POINTS = 24;

function initialState(): ServerStatus[] {
  return SERVER_CONFIGS.map((config) => ({
    config,
    connection: "connecting",
    data: null,
    lastMessageAt: null,
    error: null,
    cpuHistory: [],
  }));
}

export function useServerStreams(session: Session) {
  const [servers, setServers] = useState<ServerStatus[]>(initialState);
  const sockets = useRef<WebSocket[]>([]);
  const reconnectTimers = useRef<number[]>([]);

  useEffect(() => {
    let disposed = false;
    const token = session.access_token;

    setServers(initialState());

    function updateServer(id: string, update: Partial<ServerStatus>) {
      setServers((current) =>
        current.map((server) => (server.config.id === id ? { ...server, ...update } : server)),
      );
    }

    SERVER_CONFIGS.forEach((config, index) => {
      let attempt = 0;

      const connect = () => {
        if (disposed) return;

        updateServer(config.id, { connection: "connecting", error: null });
        const url = new URL(config.wsUrl);
        url.searchParams.set("token", token);

        const socket = new WebSocket(url.toString());
        sockets.current[index] = socket;

        socket.onopen = () => {
          attempt = 0;
          updateServer(config.id, { connection: "online", error: null });
        };

        socket.onmessage = (event) => {
          if (disposed) return;
          try {
            const payload = JSON.parse(event.data) as ServerStatusPayload;
            const receivedAt = Date.now();
            setServers((current) =>
              current.map((server) => {
                if (server.config.id !== config.id) return server;

                const nextPoint = {
                  time: new Date(payload.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  value: payload.cpu.used_percent,
                };

                return {
                  ...server,
                  // Receiving metrics establishes connectivity; collection mode does not.
                  connection: "online",
                  data: payload,
                  lastMessageAt: receivedAt,
                  error: null,
                  cpuHistory: [...server.cpuHistory, nextPoint].slice(-MAX_HISTORY_POINTS),
                };
              }),
            );
          } catch {
            updateServer(config.id, {
              connection: "error",
              error: "Received an unreadable status payload.",
            });
          }
        };

        socket.onerror = () => {
          updateServer(config.id, { connection: "error", error: "WebSocket connection failed." });
        };

        socket.onclose = () => {
          if (disposed) return;
          updateServer(config.id, { connection: "offline" });
          attempt += 1;
          const delay = Math.min(30000, 1000 * 2 ** attempt);
          reconnectTimers.current[index] = window.setTimeout(connect, delay);
        };
      };

      connect();
    });

    return () => {
      disposed = true;
      reconnectTimers.current.forEach((timer) => window.clearTimeout(timer));
      sockets.current.forEach((socket) => socket.close());
      sockets.current = [];
      reconnectTimers.current = [];
    };
  }, [session.access_token]);

  const hasLiveConnection = useMemo(
    () => servers.some((server) => server.connection === "online"),
    [servers],
  );

  return { servers, hasLiveConnection };
}
