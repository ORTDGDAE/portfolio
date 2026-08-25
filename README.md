# Portfolio Demo

This repository contains the Flask portfolio extracted from `portfolio.rar`, plus Vercel-ready deployment files.

## Live local preview

The Arena live preview is currently running the app with:

```bash
gunicorn --bind 0.0.0.0:8000 api.index:app
```

## Deploy free to Vercel

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step instructions. After connecting this GitHub repository to Vercel, you will receive a free `*.vercel.app` URL.

## Project structure

```text
api/index.py              # Vercel serverless entry point
vercel.json               # Vercel routing/build config
portfolio/                # Original Flask portfolio
  app.py
  templates/
  static/
requirements.txt          # Runtime dependencies
```

## Original portfolio README

The original project documentation remains in [`portfolio/README.md`](./portfolio/README.md).
