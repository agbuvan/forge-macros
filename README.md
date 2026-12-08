# Forge

Personal adaptive macro tracker — food diary, weight trends, and calorie targets that update from how your body actually responds.

## Features

- Google and Apple sign-in (optional until you add OAuth secrets)
- Per-account cloud sync for diary, weigh-ins, custom foods, and targets
- Adaptive expenditure from intake + trend weight
- Macro rings, progress charts, export/import backups
- Offline / this-device mode when OAuth is not configured

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3456](http://127.0.0.1:3456).

Without OAuth secrets the app runs offline on this device (localStorage + local PGlite when a DB is needed).

## Auth & database secrets

| Variable | Purpose |
| --- | --- |
| `AUTH_SECRET` | Random string for session encryption |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Google OAuth client |
| `AUTH_APPLE_ID` / `AUTH_APPLE_SECRET` | Apple Sign In (Services ID + secret) |
| `DATABASE_URL` | Postgres connection (Vercel Postgres / Neon / Cursor apps DB) |

Google Cloud Console: create an OAuth client (Web), add authorized redirect  
`https://YOUR_DOMAIN/api/auth/callback/google`.

Apple Developer: enable Sign In with Apple for a Services ID, set the same callback path  
`/api/auth/callback/apple`, and generate the client secret JWT for `AUTH_APPLE_SECRET`.

## Deploy on Vercel

1. Import [agbuvan/forge-macros](https://github.com/agbuvan/forge-macros).
2. Attach a Postgres database (Vercel Storage → Postgres) so `DATABASE_URL` is set.
3. Add the auth secrets above in Project → Settings → Environment Variables.
4. Deploy. Build runs `next build && node scripts/migrate.mjs`.

Production URL: [https://forge-macros.vercel.app](https://forge-macros.vercel.app)

## Stack

Next.js · Auth.js · Postgres · TypeScript · Tailwind · shadcn/ui · Recharts
