# Supabase keepalive

Supabase pauses Free plan projects that receive too little database activity
over a 7-day window. This repo ships a scheduled GitHub Actions workflow that
sends one real query to Postgres every day so the project stays awake, plus an
optional fallback that restores the project through the Management API if it
was paused anyway.

Files:

- `supabase/keepalive.sql` — creates the `public.keepalive` table and the RLS
  policy that lets the publishable key read it.
- `.github/workflows/supabase-keepalive.yml` — runs daily at 06:17 UTC (and on
  demand via **Run workflow**).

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
| `SUPABASE_ACCESS_TOKEN` *(optional)* | A personal access token (`sbp_...`) from <https://supabase.com/dashboard/account/tokens>, used only for auto-restore. |

If you keep the Supabase values as **environment** secrets under `production`
instead of repository secrets, add `environment: production` to both jobs in
`.github/workflows/supabase-keepalive.yml`.

### 3. Test it

Actions tab → **Supabase keepalive** → **Run workflow**, or:

```sh
gh workflow run supabase-keepalive.yml
```

A healthy run logs `HTTP 200: [{"id":1}]` from the `ping` job.

## How it works

- **`ping` (daily)** reads one row from `public.keepalive` through PostgREST
  (`GET /rest/v1/keepalive?select=id&limit=1`) using the publishable key. That
  is a genuine `SELECT` on Postgres, unlike `/auth/v1/health` or a ping to the
  frontend, which never reach the database and do not count as activity.
- **`restore` (only if `ping` failed)** derives the project ref from
  `STATUS_APP_SUPABASE_URL`, checks its status via the Management API, and if it
  is `INACTIVE`/`PAUSED` calls `POST /v1/projects/{ref}/restore`. Without
  `SUPABASE_ACCESS_TOKEN` this job logs that auto-restore is skipped and exits
  cleanly; the failed `ping` still marks the run red on purpose.

## Notes and caveats

- Supabase does not publish an exact activity threshold. Daily real queries are
  what its docs recommend ("a few requests a day is usually enough"), but only
  the Pro plan guarantees no pausing.
- GitHub can delay or skip scheduled runs under load; the job is daily so one
  missed run is harmless. GitHub also disables scheduled workflows in repos with
  no activity for 60 days, so commit occasionally if the repo goes quiet.
- Paused projects can be restored for up to 1 year, after which they are
  removed.
- To disable the keepalive, delete `.github/workflows/supabase-keepalive.yml`
  (and optionally drop the `public.keepalive` table).
