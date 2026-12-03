# Sazzad Hossain — Portfolio

A book-like, single-page portfolio built with Next.js App Router, TypeScript, Tailwind CSS, GSAP/ScrollTrigger, Lenis, Supabase, and Vercel Analytics.

## Local setup

1. Install packages with `npm install`.
2. Copy `.env.example` to `.env.local` and add the Supabase project URL, service role key, and a strong `ADMIN_PASSWORD`.
3. Run `supabase/schema.sql` in the Supabase SQL editor. It creates the project, settings, message, page-view tables, the project-cover Storage bucket, and the starter project records.
4. Run `npm run dev` and open `http://localhost:3000`.

The public page falls back to the resume-based starter content when Supabase is not configured. Contact messages, the admin dashboard, uploads, and the database page-view counter require Supabase credentials.

## Admin

Open `/admin`, sign in with `ADMIN_PASSWORD`, then manage projects, publish state, project cover uploads, contact messages, and public site settings. The session is stored in an HTTP-only, SameSite=Strict cookie and is signed with the admin password.

## Vercel

Import this project into Vercel, add the same environment variables in Project Settings, run the Supabase schema, then deploy. Vercel Analytics is mounted in the root layout; enable Web Analytics in the Vercel project settings.

`SUPABASE_SERVICE_ROLE_KEY` is server-only. Do not prefix it with `NEXT_PUBLIC_` or commit `.env.local`.
# anime-portfolio
