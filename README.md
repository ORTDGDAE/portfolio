# 🌿 Alex Carter — Premium Portfolio

A **black · emerald-green · white** premium portfolio with smooth classic animations, built on **Python Flask** — and deployable to **Netlify** as a pre-rendered static site plus a serverless API.

## ▶️ Run locally (Flask)

```bash
pip install -r requirements.txt
python app.py
# open http://localhost:5000
```

Windows users can double-click `start.bat`.

## 🚀 Deploy to Netlify

Netlify runs Python at **build time only** — there is no Python functions runtime — so the site is split in two:

| Concern | Where it runs | How |
|---|---|---|
| The page (`/`) | **Build time** | `build_static.py` renders the Jinja template through the real Flask app into `public/index.html` |
| Static assets (`/static/*`) | **CDN** | copied to `public/static/`, cached immutably (URLs carry `?v=<mtime>`) |
| `/api/chat`, `/api/ea`, `/api/indicator`, `/health` | **Runtime** | `netlify/functions/api.js` — a JavaScript twin of the Flask routes, routed via `config.path` |
| `/v2`, `/ai` | **CDN** | `[[redirects]]` in `netlify.toml` |

### Option A — Git (recommended)

1. Push this repo to GitHub/GitLab/Bitbucket.
2. In Netlify: **Add new site → Import an existing project**.
3. Build settings are read from `netlify.toml` — no manual configuration needed:
   - Build command `python3 build_static.py`
   - Publish directory `public`
   - Functions directory `netlify/functions`
   - `PYTHON_VERSION=3.11`, `NODE_VERSION=22`
4. Deploy. Flask and Jinja2 come from `requirements.txt`, which Netlify installs automatically.

### Option B — Netlify CLI

```bash
npm install -g netlify-cli
netlify login
netlify init          # link/create the site
netlify dev           # local dev: static site + functions at the real URLs
netlify deploy --prod
```

### Verify a deploy

```bash
curl -i https://<your-site>.netlify.app/            # 200, pre-rendered HTML
curl    https://<your-site>.netlify.app/health      # {"status":"ok","time":"..."}
curl    https://<your-site>.netlify.app/api/ea      # the three EA bots
curl -X POST -H 'Content-Type: application/json' \
     -d '{"message":"EA bots"}' \
     https://<your-site>.netlify.app/api/chat       # {"ok":true,"reply":"..."}
curl -i https://<your-site>.netlify.app/ai          # 301 -> /#suite
```

## ✨ What's inside

| # | Section | Highlights |
|---|---------|-----------|
| 00 | **Hero / Intro** | Animated grid + glowing orbs, staggered title reveal, animated counters |
| 01 | **Profile** | SVG avatar, skill bars, availability badge |
| 02 | **Experience** | Interactive timeline |
| 03 | **Video & Image** | Hover-zoom gallery with video tile |
| 04 | **AI Prompt** | Copy-to-clipboard prompt library |
| 05 | **AI Website (Flask demo)** | Live "Run" buttons hitting real endpoints |
| 06 | **EA Bots & Trading** | EA cards + **live chart** + custom indicators |
| 07 | **AI Chat** | Working chatbot via `/api/chat` |
| 08 | **Location & Favorites** | Stylized map + interests |
| 09 | **Contact** | Form + direct channels |

Plus: custom cursor, scroll progress, preloader, marquee, 3D tilt cards, back-to-top.

## 🧪 Tests

```bash
npm test              # tests/api.test.mjs — API contract the front-end depends on
npm run test:parity   # proves netlify/functions/api.js still agrees with app.py
```

`test:parity` compares the JavaScript function against
`tests/fixtures/flask_expected.json`, a recording of what Flask actually returns.
After changing routes or data in `app.py`, refresh the recording (needs Flask
installed) and re-run:

```bash
python3 scripts/dump_flask_expected.py
npm run test:parity
```

### Build and preview locally

```bash
npm run build     # build_static.py -> writes public/
npm run preview   # serves public/ + routes /api/* to the real function (localhost:8888)
npm run flask     # the original Flask dev server on :5000
```

`npm run preview` mimics Netlify's routing without the CLI; for full fidelity
(bundling, env vars, deploy previews) use `netlify dev`.

## 🔧 Customize

- **Name / bio / role** → `templates/index.html` (search "Alex Carter")
- **Colors** → `static/css/style.css` → `:root` variables (`--green`, `--black`, `--white`)
- **EA bot stats / chat replies / indicator data** → `app.py` **and** `netlify/functions/api.js`
  (they are twins — change both, then run `npm test`)
- **Avatar** → replace `static/images/avatar.jpg`
- **Real contact** → wire `#contactForm` to your email/API in `main.js`

## 🛠 Tech

Python · Flask · Jinja2 · Vanilla JS · Canvas · CSS animations · Netlify Functions (JS). Demo only — no external API keys.

### File map

```
app.py                       Flask app — local dev + source of truth for the page and API
build_static.py              build-time pre-render of '/' into public/ (Netlify build command)
netlify.toml                 build settings, redirects, cache headers
netlify/functions/api.js     the API at runtime (mirrors app.py's routes)
templates/index.html         Jinja template
static/                      css / js / fonts / images
tests/api.test.mjs           API contract tests           (npm test)
scripts/dump_flask_expected.py  records Flask's responses  (npm run fixture)
scripts/check_parity.mjs     app.py <-> function parity    (npm run test:parity)
tests/fixtures/flask_expected.json  the recording
tools/preview.mjs            local stand-in for Netlify routing (npm run preview)
public/                      build output (git-ignored)
```
