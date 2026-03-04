# Architecture Overview

## Pages and User Flows
- `/`: Curated job board, filters, featured jobs, legal context.
- `/analyse/[jobId]`: CV alignment flow with phased analysis and progressive result reveal.
- `/template/[jobId]`: Sample CV generator with editable sections and gated PDF export modal.
- `/admin`: Moderator-only curation panel with role management and lightweight analytics.

## Minimal Data Models
- `Job`: curated role metadata + tags + feature state + external apply URL.
- `AnalysisResult`: overlap keywords, missing keywords, explainable score, compliance notes.
- `SampleTemplate`: placeholder-driven ATS-friendly sections.

## API Endpoints
- `GET /api/jobs`: list curated jobs.
- `POST /api/jobs`: create moderator-curated role.
- `PATCH /api/jobs/[id]`: update role metadata or featured state.
- `DELETE /api/jobs/[id]`: remove role.
- `POST /api/analyse`: analyze CV text against selected curated role.
- `POST /api/template`: generate role-specific sample CV template.

## AI Integration Points
- `lib/ai.ts` isolates AI behavior logic.
- `analyseCvAgainstJob`: deterministic alignment scoring and explainable keyword matching.
- `buildSampleTemplate`: safe placeholder template synthesis (no fabricated experience).
- Front-end progressive phases simulate thought process before revealing results.

## Motion System
- Staggered card entrance on job board.
- Hover lift and depth-cue shadows for cards/buttons.
- Fade + slide page transition wrapper for route content.
- Skeleton loaders for analysis/template loading states.
- Animated alignment score meter and sequential result reveal.

## Component Structure
- `components/job-board-client.tsx`: filters + responsive board rendering.
- `components/job-card.tsx`: role presentation + CTAs + apply link labeling.
- `components/analyse-client.tsx`: phased analysis UX and explainable output.
- `components/template-client.tsx`: editable sample CV + respectful gate.
- `components/admin-client.tsx`: moderator access, curation controls, analytics widgets.

## Compliance and Legal Notes
- Job data is moderator-curated only.
- No third-party board scraping claims or integrations.
- External links are labeled "Apply on company site".
- CV analysis includes no-guarantee language.
- Sample templates are explicitly marked guidance-only.
- CV data is handled in-session and not persisted by default.

## MVP Hardening Guidance
- Replace in-memory `jobsRepository` with Postgres/Supabase implementation.
- Move moderator auth to server-side session auth.
- Add upload parsing pipeline (PDF/DOCX extraction) with explicit retention controls.
- Add ad provider callback endpoint for rewarded unlock state.
- Add event telemetry tables for real analytics.
