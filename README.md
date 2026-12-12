# Standup, Sorted
Paste the mess. Get the standup.
Turn scattered work notes into yesterday / today / blockers / decisions / shoutouts with a clarity score and blocker radar — then save it to a shared team board.
- Theme: Netlify Unwrapped Track 2 — Work Tools
- Primitives (both core): **Netlify AI Gateway** (keyless `new OpenAI()` in `netlify/functions/generate.mjs`) + **Netlify Database** (managed Postgres, `getDatabase()` in `entries.mjs`, schema in `netlify/database/migrations/`)
- Free, no login. Demo button included. Resilient local fallback if the gateway is warming up.
Deploy: `netlify deploy --prod` (credit-based/free plan). AI Gateway activates after first production deploy.
