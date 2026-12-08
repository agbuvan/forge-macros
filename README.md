# Forge

Personal adaptive macro tracker — food diary, weight trends, and calorie targets that update from how your body actually responds.

Inspired by MacroFactor’s approach: estimate expenditure from intake + trend-weight change, then set protein / carb / fat targets around that live number.

## Features

- **Onboarding** for goal, activity, units, and starting weight
- **Food diary** by meal with search across 70+ common foods
- **Custom foods** and favorites
- **Macro rings** for remaining calories, protein, carbs, and fat
- **Adaptive expenditure** from rolling intake and exponentially smoothed weight
- **Weight log** with scale vs trend charts
- **Progress charts** for intake vs burn vs target
- **Export / import** JSON backups (data lives in your browser)

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3456](http://127.0.0.1:3456).

## Deploy on Vercel

1. Push this repo to GitHub / GitLab / Bitbucket.
2. Import the project in [Vercel](https://vercel.com/new).
3. Framework preset: **Next.js** (auto-detected). Build command `next build`, output as usual — no env vars required.
4. Deploy. Your data stays in each browser’s `localStorage`; use **More → Export backup** before switching devices, then import on the new one.

Or from the Vercel CLI:

```bash
npx vercel
```

## Stack

Next.js · TypeScript · Tailwind CSS · shadcn/ui · Recharts
