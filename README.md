# Lumina v2 - AI-Native Jobseeker MVP

## Stack
- Next.js App Router (TypeScript)
- Tailwind CSS
- Framer Motion
- API routes for jobs, CV analysis, and template generation
- Prisma schema included for Postgres/Supabase-ready persistence model

## Run
1. `npm install`
2. `npm run dev`
3. Open `http://localhost:3000`

## Product Scope Implemented
- Curated job board with filters, featured roles, and external apply links
- CV alignment analysis with progressive AI phases and animated score reveal
- Sample CV template generation with in-browser editing and respectful download gate
- Moderator section with password gate, add/remove/edit feature state, and analytics preview
- Theme switcher with Light/Dark/System modes and persisted preference
- Compliance copy baked into key flows (no scraping, sample-only templates, no hiring guarantees, ephemeral CV processing)

## Notes
- Data store is in-memory for MVP speed. Replace `lib/jobs-repo.ts` with Prisma/Supabase repository for production persistence.
- CV upload input is text-first for predictable local extraction behavior. You can extend by adding PDF/DOCX parsers in `app/api/analyse/route.ts`.
- Moderator password is currently client-side MVP-level protection.
