# Deployment

This app reads deployment configuration at container startup, not at Vite build time.
Set these environment variables in CapRover for the app:

```sh
STATUS_APP_SUPABASE_URL=https://your-project.supabase.co
STATUS_APP_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
STATUS_APP_SERVER_CONFIGS=[{"id":"server-1","name":"Server 1","host":"server.example.com","wsUrl":"wss://server.example.com/ws"}]
```

`STATUS_APP_SERVER_CONFIGS` must be a JSON array. Each server needs:

```json
{
  "id": "server-1",
  "name": "Server 1",
  "host": "server.example.com",
  "wsUrl": "wss://server.example.com/ws"
}
```

The Docker entrypoint writes these values into `/usr/share/nginx/html/config.js` before nginx starts.

For local development, copy `.env.example` to `.env.local` and replace the placeholder values.
`npm start` and `npm run dev` generate `public/config.js` from `.env` and `.env.local`.
That generated file is ignored by Git and Docker.
