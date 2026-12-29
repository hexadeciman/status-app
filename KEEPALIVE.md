# Supabase keepalive

Supabase pauses Free plan projects that receive too little database activity
over a 7-day window. This repo ships a scheduled GitHub Actions workflow that
sends real queries to Postgres so the project stays awake, plus an optional
fallback that restores the project through the Management API if it was paused
anyway.

Files:

- `supabase/keepalive.sql` — creates the `public.keepalive` table and the RLS
  policy that lets the publishable key read it.
- `.github/workflows/supabase-keepalive.yml` — runs every 4 hours at :23 UTC
  (and on demand via **Run workflow**).

## Setup (one time)

### 1. Create the keepalive table

Open your Supabase project → **SQL Editor** → paste the contents of
[`supabase/keepalive.sql`](./supabase/keepalive.sql) → **Run**.

### 2. Add repository secrets

GitHub repo → **Settings → Secrets and variables → Actions → New repository
secret**:

| Secret | Value |
| --- | --- |
| `STATUS_APP_SUPABASE_URL` | `https://<project-ref>.supabase.co` |
| `STATUS_APP_SUPABASE_PUBLISHABLE_KEY` | The project's publishable (anon) key. **Never** the secret / `service_role` key. |
| `SUPABASE_ACCESS_TOKEN` *(optional)* | A personal access token (`sbp_...`) from <https://supabase.com/dashboard/account/tokens>, used only to check project status and restore when paused. Account-wide secret: never commit it or put it in the app's runtime env. |

If you keep the Supabase values as **environment** secrets under `production`
instead of repository secrets, add `environment: production` to both jobs in
`.github/workflows/supabase-keepalive.yml`.

### 3. Test it

Actions tab → **Supabase keepalive** → **Run workflow**, or:

```sh
gh workflow run supabase-keepalive.yml
```

A healthy run logs three lines like `Query 1/3 - HTTP 200: [{"id":1}]` in the
`ping` job.

To check the Management API token without waiting for a paused project, run the
workflow manually with **verify_restore** checked:

```sh
gh workflow run supabase-keepalive.yml -R hexadeciman/status-app -f verify_restore=true
```

That runs the `restore` job in verify-only mode: it reads the project status
with `SUPABASE_ACCESS_TOKEN` and logs `VERIFY_OK: token works, project status is
ACTIVE_HEALTHY` (it never calls restore in this mode).

## How it works

- **`ping` (every 4 hours, 3 queries per run)** reads one row from
  `public.keepalive` through PostgREST
  (`GET /rest/v1/keepalive?select=id&limit=1`) using the publishable key, with
  two 20-second gaps between queries. That is 18 genuine `SELECT`s per day,
  unlike `/auth/v1/health`, an RPC that returns a constant, or a ping to the
  frontend, which never reach the database and do not count as activity.
  Each query is retried 3 times on transient errors, must return HTTP 200, and
  must return the expected `[{"id":1}]` row, so a broken RLS policy fails the
  run loudly instead of silently pinging for nothing.
- **`Keep this schedule enabled`** calls the GitHub API to re-enable this
  workflow on each run. GitHub disables scheduled workflows in public repos
  with no activity for 60 days; re-enabling while the workflow is still active
  appears to reset that clock, but the behaviour is undocumented, so commit
  occasionally if the repo goes quiet. The step is non-fatal.
- **`restore` (only if `ping` failed, or when manually run with
  `verify_restore`)** derives the project ref from `STATUS_APP_SUPABASE_URL`,
  checks its status via the Management API, and if it is `INACTIVE`/`PAUSED`
  calls `POST /v1/projects/{ref}/restore`. Without a real
  `SUPABASE_ACCESS_TOKEN` this job logs that auto-restore is skipped and exits
  cleanly; the failed `ping` still marks the run red on purpose so GitHub
  emails you.

## Why 6 runs and 3 queries per run

Supabase's docs say "a few user requests to the database each day over the
previous week is typically enough", but they publish no exact threshold and
call it a guarantee only on paid plans. Community reports from late 2026 show
projects getting pause warnings or pausing despite green keepalives when the
ping was a gateway-only endpoint, an RPC that touched no table, a single daily
or once-every-3-days query, or when GitHub delayed/skipped the cron. People who
got hit generally moved to 4–6 runs a day with real table reads, which is what
this workflow does. Cost is roughly 1 Actions minute per run (~180 min/month on
a private repo, free on public), well inside the 2000 free minutes.

## Notes and caveats

- Only the Pro plan guarantees no pausing. This keeps a Free project alive in
  practice; a Supabase "going to be paused" warning email means it is time to
  check the run logs and raise the cadence.
- GitHub can delay or skip scheduled runs under load; with 6 runs a day a
  missed run is harmless.
- Paused projects can be restored for up to 1 year, after which they are
  removed.
- To disable the keepalive, delete `.github/workflows/supabase-keepalive.yml`
  (and optionally drop the `public.keepalive` table).
