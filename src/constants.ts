import type { ServerConfig } from "@/types/status";

type RuntimeConfig = {
  supabaseUrl?: string;
  supabasePublishableKey?: string;
  serverConfigs?: ServerConfig[];
};

const runtimeConfig: RuntimeConfig = window.__STATUS_APP_CONFIG__ ?? {};

function requiredConfig(value: string | undefined, envName: string): string {
  if (!value) {
    throw new Error(`Missing required status app configuration: ${envName}`);
  }

  return value;
}

function parseServerConfigs(value: string | undefined): ServerConfig[] {
  if (!value) return [];

  const parsed = JSON.parse(value) as ServerConfig[];
  if (!Array.isArray(parsed)) {
    throw new Error("Server configuration must be a JSON array.");
  }

  return parsed;
}

export const SUPABASE_URL = requiredConfig(
  runtimeConfig.supabaseUrl ?? import.meta.env.VITE_SUPABASE_URL,
  "STATUS_APP_SUPABASE_URL",
);

export const SUPABASE_PUBLISHABLE_KEY = requiredConfig(
  runtimeConfig.supabasePublishableKey ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  "STATUS_APP_SUPABASE_PUBLISHABLE_KEY",
);

export const SERVER_CONFIGS: ServerConfig[] =
  runtimeConfig.serverConfigs ?? parseServerConfigs(import.meta.env.VITE_SERVER_CONFIGS);

export const CRITICAL_USAGE_PERCENT = 90;
