# 🌿 Alex Carter — Premium Portfolio

A **black · emerald-green · white** premium portfolio with smooth classic animations, built on **Python Flask**. Live and running in your browser preview.

## ▶️ Run locally

```bash
cd portfolio
pip install -r requirements.txt
python app.py
# open http://localhost:5000
```

## ✨ What's inside

| # | Section | Highlights |
|---|---------|-----------|
| 00 | **Hero / Intro** | Animated grid + glowing orbs, staggered title reveal, animated counters |
| 01 | **Profile** | SVG avatar, skill bars, availability badge |
| 02 | **Experience** | Interactive timeline |
| 03 | **Video & Image** | Hover-zoom gallery with video tile |
| 04 | **AI Prompt** | Copy-to-clipboard prompt library |
| 05 | **AI Website (Flask demo)** | Live "Run" buttons hitting real Flask endpoints |
| 06 | **EA Bots & Trading** | EA cards + **live chart** + custom indicators |
| 07 | **AI Chat** | Working chatbot via `/api/chat` |
| 08 | **Location & Favorites** | Stylized map + interests |
| 09 | **Contact** | Form + direct channels |

Plus: custom cursor, scroll progress, preloader, marquee, 3D tilt cards, back-to-top.

## 🔧 Customize

- **Name / bio / role** → `templates/index.html` (search "Alex Carter")
- **Colors** → `static/css/style.css` → `:root` variables (`--green`, `--black`, `--white`)
- **EA bot stats / chat replies / indicator data** → `app.py`
- **Avatar** → replace the inline SVG in `index.html` with an `<img>`
- **Real contact** → wire `#contactForm` to your email/API in `main.js`

## 🛠 Tech
Python · Flask · Jinja2 · Vanilla JS · Canvas · CSS animations. Demo only — no external API keys.
