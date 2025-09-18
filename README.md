# Trabbi Scraper (worker)

## Setup

1. `pnpm i`
2. Copy `.env.example` → `.env.local` and fill:
   - `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_KEY`
   - `REDIS_URL`
3. Run:
   - Dev: `pnpm dev` (starts API + worker)
   - Build: `pnpm build && pnpm start`

## Enqueue a job

- API: `curl -XPOST http://localhost:8787/enqueue -H 'content-type: application/json' -d '{
  "source":"directory_static",
  "query":{"category_slug":"carpenters","city":"Guadalajara","country":"MX","lang":"es-MX"}
}'`

- or script: `pnpm enqueue:sample`

## Notes

- `adapters/directoryStatic.ts` uses placeholder selectors. Point it to a directory you’re allowed to crawl and adjust CSS selectors.
- All writes go to Supabase with the **service key** (`supabaseAdmin`).
- Dedupe is phone-first; fallback is `name+address`.
- Add more adapters in `adapters/` and register them in `adapters/registry.ts`.
