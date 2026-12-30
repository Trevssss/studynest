# StudyNest

A study platform for Nigerian exam candidates (JAMB UTME, WAEC, NECO, Post-UTME): career-based subject picks, a reading room, CBT-style practice, timed mocks, a focus timer with ambient sound, and a contributor question bank.

**StudyNest is not affiliated with JAMB, WAEC or NECO.**

## Run it

Two modes:

```powershell
# 1. Static demo (no build step): open index.html, or
node tools/serve.js 8765

# 2. Full app with the provider proxy and contributor bank
node server.js          # http://localhost:8787
```

The static demo does everything on-device except the online question APIs and the contributor bank, which need `server.js`.

## Tests

```powershell
node tools/test-bank.js         # 30 server-side role/workflow checks
node tools/content-report.js    # content counts + validation per subject
```

## What is in the project

```
index.html  manifest.webmanifest  sw.js  404.html  favicon.*  sitemap.xml  robots.txt
css/        design tokens, base, components, reading, tests, timer, landing, motion, print
js/         router + views (landing, onboarding, dashboard, reader, tests, timer, cards, bank)
content/    careers.js, lessons.js, questions.js + README.md (JSON format)
server/     providers.js (ALOC / SdashAPI adapters), bank.js (roles + review workflow), fixtures/
server.js   static app + POST /api/questions + /api/report + /api/bank/*
tools/      serve.js, test-bank.js, content-report.js
docs/       sitemap, flows, schema, stack, design system, roadmap
data/       created at runtime (bank.json, uploads, logs) - never served as static files
```

## Content

- 33 subjects (all JAMB UTME subjects plus WAEC/NECO extras), grouped Core / Science / Commercial / Arts / Languages.
- Lessons and practice questions authored by StudyNest, labelled **Practice question**, never as official past questions.
- Exact counts per subject: `node tools/content-report.js --markdown`.
- Language subjects (Hausa, Igbo, Yoruba, French, Arabic) have no questions yet: they are flagged for a fluent speaker.
- Topic lists come from StudyNest's own content. Official JAMB syllabus topics were **not** imported: the IBASS site could not be opened from the build environment. Provide the official syllabus PDFs to replace or expand them.

## Question providers

`server/providers.js` exposes one function:

```js
getQuestions({ exam, subject, year, count }) // → { ok, provider, questions[], meta }
```

- One adapter per provider: **ALOC** (`X-API-Key`, `/api/v1/questions`) and **SdashAPI** (`AccessToken`, `/api/v1/q`).
- Both are normalised to one shape with `provider` and `year` when supplied.
- Duplicates are removed; a duplicate whose answer differs is hidden and flagged.
- Falls back to the other permitted provider when one fails or returns nothing.
- `SDASH_MODE=off|sandbox|paid`. Sandbox is refused in production, never cached and never stored. Production uses ALOC; Sdash is used there only when `SDASH_MODE=paid`.
- Calls are logged (without question content), rate-limited, single-attempt (no retries), and capped to small counts to save credits.
- API keys stay in the server environment. `tools/test-api` style checks: grep the client for keys (none).
- Provider answers may contain errors. Every question shown online has a **Report this question** button.

## Contributor bank

Roles (enforced by the server, not the screen): **contributor** writes and edits drafts; **reviewer** checks assigned subjects; **admin** invites, assigns, publishes and removes.

Flow: `draft → in_review → approved | returned (comment) → published`. A reviewer picks an answer **before** seeing the writer's; if they differ the question is returned. Nobody can approve their own. Reported questions go back to review. Every item is labelled a practice question.

The first admin invite link is printed on first run and saved to `data/bootstrap-admin.txt` in development. Invites are single-use, expire after 14 days and are bound to the invited email. Sessions are HttpOnly cookies. Only name, email, role and subjects are stored.

## Environment variables

See `.env.example`. Summary: `PORT`, `NODE_ENV`, `DATA_DIR`, `ADMIN_EMAIL`, `ALOC_API_KEY`, `SDASH_MODE`, `SDASH_API_KEY`, `PROVIDER_FIXTURES` (dev only).

## Deploy steps

1. Pick a host that runs Node (a free tier such as Render or Railway, or any VPS): `node server.js`.
2. Set env vars in the host's dashboard: `NODE_ENV=production`, `ALOC_API_KEY`, `SDASH_MODE=paid` only if you have paid Sdash access, `ADMIN_EMAIL`, and a persistent `DATA_DIR` (mount a disk; the JSON bank and uploads live there).
3. Point the domain at the service, then replace `studynest.example` in `sitemap.xml`, `robots.txt` and the OG URLs, and `contactEmail` in `js/config.js`.
4. First boot prints the admin invite. Open it once to create your admin account. Delete `data/bootstrap-admin.txt` after use.
5. Keep `.env` and `data/` out of any static upload. The server refuses to serve `server/`, `data/`, `tools/` and `.env`.
6. For a pure static host, deploy everything except `server/`, `server.js` and `data/`; online questions and the bank will show their "server needed" states.

## Free-tier limits to plan for

- ALOC: 1 credit per questions request (up to 15 questions), free tier rate limit 30 requests/min.
- SdashAPI: Sandbox credits are a one-off testing allowance. Production use needs a paid plan. See their pricing page.
- The server caps provider calls at 40/hour and 10/minute per IP to protect credits.
- The JSON-file bank is fine for a small contributor team; move to Postgres at the schema in `docs/03-database-schema.md` if it grows.
