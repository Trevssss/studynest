# Saving to GitHub and deploying on Vercel

## 1. Create the repository

From the project folder (`studynest`):

```powershell
git init
git add .
git commit -m "StudyNest: study platform with reading room, CBT mocks, timer and question bank"
git branch -M main
```

Create an empty repository on GitHub (no README, no .gitignore), then:

```powershell
git remote add origin https://github.com/<your-username>/studynest.git
git push -u origin main
```

`data/` and `.env` are ignored by `.gitignore`, so no student emails, sessions or API keys are committed.

## 2. Import into Vercel

1. Go to vercel.com → **Add New** → **Project** → import the GitHub repository.
2. Framework preset: **Other**. Root directory: the repository root (this folder). No build command, no output directory.
3. Add environment variables (Project → Settings → Environment Variables):
   - `ALOC_API_KEY` — your ALOC key (server-side only).
   - `SDASH_MODE` — `off` unless you have paid SdashAPI access (`paid`); never `sandbox` in production.
   - `SDASH_API_KEY` — only if `SDASH_MODE=paid`.
   - `NODE_ENV` = `production`.
4. Deploy. Every push to `main` redeploys automatically.

## What runs on Vercel

| Feature | On Vercel |
|---|---|
| Reading room, tests, mock, timer, flashcards, PWA/offline | Yes (static) |
| `POST /api/questions` (ALOC / paid Sdash) | Yes, via `api/questions.js` if keys are set |
| `POST /api/report` | Yes, but reports go to the function log (`QUESTION_REPORT ...`) |
| Contributor question bank (`/api/bank/*`) | **No** — it needs a persistent database. The UI shows its "server needed" message. Run `node server.js` locally for the bank. |

Rate limiting on Vercel is per function instance and therefore weaker than the Node server. If usage grows, move the provider proxy behind a shared store or a paid gateway.

## Custom domain and metadata

After the first deploy, replace `studynest.example` in `sitemap.xml`, `robots.txt` and the Open Graph URLs with your Vercel domain (or custom domain), and update `contactEmail` in `js/config.js`.

## Local full app (with the bank)

```powershell
node server.js   # http://localhost:8787
```
