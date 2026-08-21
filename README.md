# Vestal — Wedding Planner

A wedding planning webapp: guests & RSVPs, seating charts, budget, vendors, a
gift registry, the day-of schedule, and a public "find your table" page for
guests — all in one place, in Portuguese and English.

Built with React, TypeScript, Vite, Tailwind CSS, shadcn/ui and Supabase.

## Features

- **Auth** — email/password sign-up and sign-in (Supabase Auth).
- **Guests & RSVP** — guest list, RSVP tracking, dietary restrictions, plus-ones.
- **Seating** — table planner with drag-free click-to-assign guests.
- **Budget** — estimated vs. actual spend, deposits, balances, by category.
- **Vendors** — supplier tracking with status, quotes, deposits and contacts.
- **Gifts** — a gift registry with status tracking.
- **Day-of schedule** — a printable run-of-show timeline.
- **Find your table** (`/mesa/:slug`) — a public page, no account needed,
  where guests type their name and see their assigned table and table-mates.
- **PT / EN** language toggle.

## Getting started

```bash
npm install
cp .env.example .env   # fill in your Supabase project URL and anon key
npm run dev
```

Other scripts:

```bash
npm run build      # type-check and build for production
npm run lint        # ESLint
npm run typecheck   # TypeScript only, no build
npm run preview      # preview the production build locally
```

## Database (Supabase)

The schema lives in `supabase/migrations/`. Every table is protected by Row
Level Security: each signed-in user can only read and write their own
wedding's data. The `/mesa/:slug` page never queries tables directly — it
calls two narrow `SECURITY DEFINER` database functions
(`get_public_wedding`, `find_my_table`) that return just the couple's public
details and one guest's own table assignment, nothing else.

To apply the migrations to a Supabase project:

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

(Or run the SQL files in `supabase/migrations/`, in order, from the
Supabase dashboard's SQL editor.)

## Environment variables

| Variable | Description |
| --- | --- |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

`.env` is git-ignored — never commit real credentials. Set the same two
variables in your deployment platform (e.g. Vercel → Project Settings →
Environment Variables).

## Deploying

The app is a static Vite build (`npm run build` outputs to `dist/`), so it
deploys as-is to Vercel, Netlify or any static host. On Vercel: import the
GitHub repo, framework preset "Vite", and set the two environment variables
above before the first deploy.
