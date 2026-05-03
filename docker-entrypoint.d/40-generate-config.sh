#!/bin/sh
set -eu

CONFIG_PATH="/usr/share/nginx/html/config.js"

json_string() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g; s/^/"/; s/$/"/'
}

SERVER_CONFIGS="${STATUS_APP_SERVER_CONFIGS:-[]}"

cat > "$CONFIG_PATH" <<EOF
window.__STATUS_APP_CONFIG__ = {
  supabaseUrl: $(json_string "${STATUS_APP_SUPABASE_URL:-}"),
  supabasePublishableKey: $(json_string "${STATUS_APP_SUPABASE_PUBLISHABLE_KEY:-}"),
  serverConfigs: $SERVER_CONFIGS
};
EOF
