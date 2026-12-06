# AscelStack API

The company's dedicated API server: a Cloudflare Worker that sits between **the public** (ascelstack.com) and **company users** (the AscelStack One desktop app). Neither side ever talks to the database directly.

```
 ascelstack.com ──► /public/v1  ─┐
                                 ├─► AscelStack API (this Worker) ──► Supabase Postgres (RPC only)
 AscelStack One ──► /v1 (+auth) ─┘        │
                                          └─► Clerk (Google sign-in, invite-only)
```

| Surface | Who | Protection |
|---|---|---|
| `/public/v1/*` | Website visitors | Exact-origin CORS, 60 req/min per IP, 8 KB bodies, Turnstile + honeypot on enquiries, only published content |
| `/auth/*`, `/desktop/*` | Desktop sign-in | Clerk-verified Google account → founder/staff allowlist in the database → device approval by a founder |
| `/v1/*` | Signed-in company users | Device session token (hashed in the DB), 600 req/min, role permission matrix + row scope enforced in Postgres, audit log |

Full endpoint reference: [docs/API.md](https://github.com/ASCEL6251/AscelStackOne/blob/main/docs/API.md) in the desktop repository.

## Connected services

| Service | Resource |
|---|---|
| Supabase | Project **AscelStackOfficial** (`suvzsfncstuvgpvuyioc`, ASCELStack's Org). Both migrations in `supabase/migrations` are applied. |
| Clerk | Production application **Ascelstack** (`clerk.ascelstack.com`), shared with ascelstack.com. Only emails listed in `ascel_members` can open the company panel. |
| Founders | CEO Sanchari Basak, CTO Sujoy Moulick, CFO Souvik Chowdhury are provisioned. COO and CMO: add their emails (see below). |

## Run locally

```bash
npm ci
# .dev.vars is git-ignored. Paste the Supabase secret key into SUPABASE_SERVICE_ROLE_KEY first.
npm run dev            # http://localhost:8787/health
npm run check && npm test
```

The desktop app built with `ASCELSTACK_API_ORIGIN=http://localhost:8787` (debug build) signs in against this local server.

## Deploy (Cloudflare dashboard → Workers → Import a repository)

1. Push this folder to its own GitHub repository.
2. In Cloudflare, **Workers & Pages → Create → Import a repository**. Pick the repo. Build command: `npm ci`; deploy command: `npx wrangler deploy`.
3. Add the **secrets** under the Worker's **Settings → Variables and Secrets** (type *Secret*), or with `npx wrangler secret put NAME`:
   - `SUPABASE_SERVICE_ROLE_KEY` — Supabase → Project Settings → API Keys → secret key
   - `CLERK_SECRET_KEY` — Clerk → AscelStack One → API Keys
   - `TURNSTILE_SECRET_KEY` — Cloudflare → Turnstile → your ascelstack.com widget
4. The address: `wrangler.jsonc` routes the Worker to **api.ascelstack.com** (needs the ascelstack.com zone in the same account). Otherwise set `"workers_dev": true` and change `BROWSER_AUTH_ORIGIN` to the workers.dev URL.
5. Check `https://api.ascelstack.com/health`.
6. Rebuild the desktop app with `ASCELSTACK_API_ORIGIN=https://api.ascelstack.com`.

Never put secrets in `wrangler.jsonc` or commit `.dev.vars`.

## Before going live

- **Clerk production instance.** The keys in `wrangler.jsonc` are Clerk's *development* instance (shows a "Development mode" badge, fine for internal testing). For production, create the production instance in the Clerk dashboard for ascelstack.com, add its DNS records, configure your own Google OAuth credentials, then replace `CLERK_PUBLISHABLE_KEY`, `CLERK_ISSUER` and the `CLERK_SECRET_KEY` secret.
- **Invite people in Clerk.** Sign-up is restricted, so each founder and staff member needs a Clerk invitation (Clerk → Users → Invitations) for their Google address, in addition to being added in the app (founders here, staff via People → Staff).
- **COO and CMO.** Add `FOUNDER_COO_EMAIL` / `FOUNDER_CMO_EMAIL` to `vars`, and add their rows:
  ```sql
  insert into public.ascel_members (email, display_name, role, title)
  values ('<email>', 'Somnath Das', 'COO', 'Chief Operating Officer');
  ```
- **First device.** The first founder device is approved once in SQL (see `docs/FIRST_DEVICE.md`); after that, founders approve devices in the app.

## Layout

| Path | |
|---|---|
| `src/index.ts` | App, security headers, body limits, sign-in routes, scheduled cleanup |
| `src/public.ts` | Public website routes |
| `src/workspace.ts` | Company panel routes |
| `src/resources.ts` | Field-level validation for every record type |
| `supabase/migrations` | Database schema, rules, permissions and lockdown |
| `test/` | Integration tests running both migrations in PGlite |

© 2026 Ascelstack. Proprietary — all rights reserved.
