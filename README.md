# MektepAI

MektepAI is a Kazakh-first digital school environment prototype. The preview includes a public product site, a sample student dashboard, and an interactive mock AI assistant. All preview data is fictional; accounts and school records are not stored.

## Stack

- Next.js App Router, React, TypeScript, Tailwind CSS
- Supabase Auth and PostgreSQL integration foundations
- Zod request validation and a server-side mock AI endpoint
- Locally bundled Noto Sans and Manrope fonts

## Local development

Requires Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000. The `/app` preview and `/api/ai` use fictional demo data and work without credentials.

## Supabase setup

1. Create a Supabase project and set its URL and anon key in `.env.local`.
2. Keep `SUPABASE_SERVICE_ROLE_KEY` server-only; never prefix it with `NEXT_PUBLIC_`.
3. Apply `supabase/migrations/20260930120000_initial_schema.sql` with the Supabase CLI or SQL editor.
4. Run `supabase/seed.sql` for fictional school structure.
5. Configure auth redirect URLs and email verification before enabling account workflows.

Auth UI, approval workflows, production storage uploads, and generated database types are not implemented. Login explains this instead of accepting credentials without real authentication.

## AI configuration

`/api/ai` is a deterministic mock. It validates request size, applies a small per-process rate limit, and returns fictional schedule, homework, or learning responses. No external model key is used. A production provider needs server-side permission-aware retrieval, durable rate limiting, and safety checks.

## Verification

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Deployment

Deploy to Vercel and set environment variables there. Configure production Supabase, apply migrations, set `NEXT_PUBLIC_APP_URL`, and verify auth redirects and RLS before connecting real school data. No public deployment is included yet.