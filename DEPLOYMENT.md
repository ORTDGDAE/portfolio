# Deployment Guide

This Flask portfolio is ready for a free public demo deployment.

## Option 1 — Vercel (recommended for `*.vercel.app`)

1. Push this branch to GitHub:
   ```bash
   git push origin arena/01a0391a-portfolio
   ```
2. Open <https://vercel.com/new> and import `ORTDGDAE/portfolio`.
3. Set these values if Vercel asks:
   - **Framework Preset:** Other
   - **Root Directory:** `./`
   - **Build Command:** leave empty
   - **Output Directory:** leave empty
   - **Install Command:** `pip install -r requirements.txt`
4. Vercel will detect:
   - `vercel.json`
   - `api/index.py`
   - Python runtime from `@vercel/python`
5. Click **Deploy**. You will get a free URL such as:
   `https://portfolio-xxxx.vercel.app`

### What was added for Vercel

- `api/index.py` — Vercel Python serverless entry point.
- `vercel.json` — routes all requests to the Flask app.
- `requirements.txt` — Python dependencies.
- `.vercelignore` — excludes large/non-runtime files from deployment upload.

> Note: Vercel's Python serverless functions are intended for front-end/serverless workloads. This app is mostly static with small JSON APIs, so it works well for a demo.

## Option 2 — Render free web service

1. Push to GitHub.
2. Create a new **Web Service** at <https://render.com>.
3. Connect this repository.
4. Use:
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn api.index:app`
5. Deploy and use the free `onrender.com` URL.

## Option 3 — Railway / Fly.io / Hugging Face Spaces

Use the same start command:

```bash
gunicorn api.index:app
```

## Run locally

```bash
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
gunicorn --bind 0.0.0.0:8000 api.index:app
```

Then open <http://localhost:8000>.
