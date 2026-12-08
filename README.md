# Forge

Personal adaptive macro tracker — food diary, weight trends, and calorie targets that update from how your body actually responds.

## Features

- **Login-first** home screen (email + password) with cloud sync
- Optional **Google** sign-in when OAuth secrets are set
- Explicit **Continue offline** opt-in (never silent)
- Responsive CSS grid layout: phone bottom nav, tablet/desktop sidebar
- Adaptive expenditure from intake + trend weight
- Macro rings, progress charts, export/import backups

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3456](http://127.0.0.1:3456).

## Auth & database

| Variable | Purpose |
| --- | --- |
| `AUTH_SECRET` | Session encryption (≥32 random chars; required in production) |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | Optional Google OAuth |
| `DATABASE_URL` | Postgres (Neon on Vercel) |

Email/password accounts are built-in — no Apple required. Google Cloud Console: OAuth Web client with redirect  
`https://YOUR_DOMAIN/api/auth/callback/google`.

## Security

- Passwords hashed with scrypt (N=16384); login uses constant-time verify + dummy hash for missing users
- Password rules: 10–128 chars, letter + number, no spaces
- Rate limits on register, login, and state sync; CSRF via `Sec-Fetch-Site` / Origin checks
- HttpOnly `__Secure-` session cookies, 14-day JWT sessions, sanitized cloud state payloads
- Security headers: CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, locked-down Permissions-Policy

## Deploy on Vercel

1. Repo: [agbuvan/forge-macros](https://github.com/agbuvan/forge-macros)
2. Postgres via Neon integration (`DATABASE_URL`)
3. Set `AUTH_SECRET` (and optional Google keys)
4. Build: `next build && node scripts/migrate.mjs`

Production: [https://forge-macros.vercel.app](https://forge-macros.vercel.app)

## Stack

Next.js · Auth.js · Postgres · TypeScript · Tailwind · shadcn/ui · Recharts
