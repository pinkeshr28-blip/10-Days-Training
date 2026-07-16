# Sage Academy — Dental Nurse Training Platform

Runs Sage Dental Nursing's 10-Day Intensive Dental Nurse Training Program: day-by-day tracking, daily reflections, tutor feedback (day-level and end-of-course), a skills self-assessment checklist, and an admin-gated release for end-of-course feedback.

## Stack

- **Next.js 16** (App Router, TypeScript) — note: this Next.js version renames `middleware.ts` to `proxy.ts` (same behavior, see `src/proxy.ts`)
- **Tailwind CSS v4** — brand palette and fonts defined in `src/app/globals.css`
- **Prisma 7** — the new `prisma-client` generator, which requires an explicit driver adapter (`@prisma/adapter-pg`) rather than reading `DATABASE_URL` implicitly. See `src/lib/prisma.ts`.
- **Postgres**
- **Resend** — transactional email; falls back to logging emails to the console when `RESEND_API_KEY` is unset, so the whole app works locally without a Resend account
- Passwordless auth: email + 6-digit OTP, no passwords stored anywhere

## Roles

- **Admin** — invites tutors/students, creates cohorts from the course template, sets each cohort day's real date, assigns per-student surgery number + paired-with name per day, edits the skills checklist template, and is the only role that can release a tutor's *overall* feedback to a student.
- **Tutor** — sees assigned students, leaves day-level feedback once a student submits a reflection (visible to the student immediately), and submits one overall (strengths/weaknesses/suitable roles) feedback per student at the end of the course.
- **Student** — sees their 10-day ledger with real dates/surgery/pairing, submits daily reflections, sees day-level tutor feedback as it's given, fills in the skills checklist, and sees the tutor's overall feedback only once admin releases it.

## Local development

```bash
npm install
npm run dev
```

Requires a `.env` (git-ignored) — see `.env` in this repo for the full list of variables. Key ones:

```
DATABASE_URL=              # Postgres connection string
RESEND_API_KEY=            # leave empty to log emails to the console instead
EMAIL_FROM=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SESSION_SECRET=            # generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

For local Postgres without Docker/Homebrew, this project uses Prisma's own dev database:

```bash
npx prisma dev -d --name sage-dental   # prints a DATABASE_URL to put in .env
```

Note: `prisma migrate dev` doesn't work against that local dev database (a wire-protocol gap in its PGlite backend causes error P1017) — use `npx prisma db push` for local schema syncs instead. Point `DATABASE_URL` at a real Postgres (Neon or Supabase both have free tiers) before creating a real migration history or deploying.

Seed the course template, skills checklist template, and a small set of demo users/cohort:

```bash
npx tsx prisma/seed.ts
```

## Deployment

Not yet deployed. Before deploying: point `DATABASE_URL` at a real Postgres, run a real `prisma migrate dev` against it to generate a migration history, set a real `RESEND_API_KEY` and verified sending domain, and set `SESSION_SECRET`/`NEXT_PUBLIC_SITE_URL` for the production environment.
