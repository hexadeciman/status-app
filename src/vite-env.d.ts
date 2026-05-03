/// <reference types="vite/client" />

import type { ServerConfig } from "@/types/status";

declare global {
  interface Window {
    __STATUS_APP_CONFIG__?: {
      supabaseUrl?: string;
      supabasePublishableKey?: string;
      serverConfigs?: ServerConfig[];
    };
  }
}
