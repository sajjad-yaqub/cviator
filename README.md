# CViator

A five-step CV tailoring workspace. Upload a PDF resume, paste a job description, and CViator
shows which requirements you actually cover, asks a couple of short follow-up questions to surface
experience you never wrote down, rewrites your bullets around the role's own keywords, and exports
the result as an ATS-friendly resume in one of ten templates.

## The flow

1. **Upload** — drop a CV in PDF and paste the job description. Text is extracted in the browser.
2. **Gaps** — the AI benchmarks your CV against the posting and lists covered, partially covered
   and missing requirements, each with the exact line of the CV it judged.
3. **Questions** — one to three targeted questions aimed at the gaps, so real achievements can be
   added instead of invented ones.
4. **Rewrite** — your bullets are rewritten around the job's language, using only what you supplied.
5. **Templates** — preview the tailored CV in ten layouts and download it as a PDF.

## Stack

- [TanStack Start](https://tanstack.com/start) (React 19, Vite)
- Built-in AI gateway for analysis, questions and rewriting (`src/lib/cviator.functions.ts`)
- pdf.js for CV text extraction, loaded only in the browser (`src/lib/cviator-pdf.ts`)
- Lovable Cloud (Supabase) enabled — no CV data is stored yet

## Development

```sh
bun install
bun run dev
```

Tests: `bun run test` (vitest). Typecheck: `bunx tsc -b --noEmit`.

## Notes

- Analysis runs server-side as a server function; nothing is sent to the AI until you press
  Analyze, and no copy of your CV is kept afterwards.
- The visual styles captured from the original site live in `src/styles/site.css`; the
  five-step flow styles are in `src/styles/workflow.css`.
- `src/routes/api/sync-repo.ts` was a one-off maintenance endpoint used to publish this branch
  and is expected to be deleted.
