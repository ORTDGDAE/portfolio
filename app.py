"""
Premium Portfolio — Flask Demo Backend
=======================================
A demo-only Flask server that powers a premium black / emerald-green / white
portfolio with an interactive AI Chat endpoint, EA-bot stats, and trading
indicator data.

Run:
    pip install -r requirements.txt
    python app.py
Then open http://localhost:5000
"""

import os
import random
from datetime import datetime
from flask import Flask, render_template, jsonify, request, redirect

app = Flask(__name__)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


# Cache-busting: stamp every static asset URL with a version that changes
# whenever the file is edited, so browsers/proxies ALWAYS fetch the fresh copy
# (prevents the "stale cached CSS/JS shows a blank page" problem for good).
@app.context_processor
def inject_asset_version():
    def _v(rel):
        try:
            return str(int(os.path.getmtime(os.path.join(app.static_folder, rel))))
        except OSError:
            return "1"
    return {"v_css": _v("css/style.css"), "v_js": _v("js/main.js"), "v_uicons": _v("css/uicons.css")}


# Never let static files be cached long while developing.
app.config["SEND_FILE_MAX_AGE_DEFAULT"] = 0


@app.after_request
def _no_cache_html(resp):
    """Never serve a stale HTML shell from cache — always revalidate."""
    if "text/html" in resp.headers.get("Content-Type", ""):
        resp.headers["Cache-Control"] = "no-cache, no-store, must-revalidate"
    return resp


# ---------------------------------------------------------------------------
# Pages
# ---------------------------------------------------------------------------
@app.route("/")
def index():
    # Single merged portfolio — all data from the former v2 + AI Suite pages.
    return render_template(
        "index.html",
        stats=V2_STATS,
        services=V2_SERVICES,
        pricing=V2_PRICING,
        testimonials=V2_TESTIMONIALS,
        posts=V2_POSTS,
        features=AI_FEATURES,
    )


@app.route("/health")
def health():
    return jsonify(status="ok", time=datetime.utcnow().isoformat())


# ---------------------------------------------------------------------------
# Demo: AI Chat (rule-based, no external API)
# ---------------------------------------------------------------------------
KNOWLEDGE = {
    "hello": "Hello! I'm your portfolio assistant. Ask me about EA bots, trading indicators, or AI prompts.",
    "hi": "Hi there! How can I help you explore this portfolio today?",
    "ea": "My Expert Advisor (EA) bots run 24/7 on MetaTrader with trend-following and grid strategies, averaging ~62% win-rate in backtests.",
    "bot": "I build automated trading bots for forex and crypto — scalping, grid, and mean-reversion styles, all backtested.",
    "indicator": "I design custom indicators: RSI divergence, VWAP bands, harmonic patterns, and ML-based signal scoring.",
    "ai": "I craft AI prompts for code, content, and analytics — including a prompt library you can browse in the AI Prompt section.",
    "prompt": "Great prompts are specific, structured, and give examples. Check the AI Prompt section for ready-to-use templates.",
    "trading": "My trading systems combine technical indicators with risk management — never risking more than 1-2% per trade.",
    "experience": "I have several years building trading systems, AI tools, and full-stack apps. See the Experience timeline!",
    "contact": "You can reach me through the contact form at the bottom of the page or via the social links.",
    "skill": "Core skills: Python, Flask, MQL4/5, Pine Script, AI/ML, and modern front-end (HTML/CSS/JS).",
    "location": "Based in Phnom Penh, Cambodia — available worldwide (remote).",
    "thanks": "You're welcome! Anything else you'd like to know?",
}


def local_reply(message: str) -> str:
    msg = message.lower()
    for key, reply in KNOWLEDGE.items():
        if key in msg:
            return reply
    if "?" in message:
        return ("Great question! For specifics on EA bots, indicators, or AI prompts, "
                "browse the sections above — or ask about 'experience', 'skills', or 'contact'.")
    fallbacks = [
        "Interesting! Tell me more, or ask about EA bots, indicators, or AI prompts.",
        "I'm a demo assistant — try asking about 'trading', 'EA bots', or 'skills'.",
        "Let's explore! Check the Experience and AI Prompt sections for details.",
    ]
    return random.choice(fallbacks)


@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json(silent=True) or {}
    message = (data.get("message") or "").strip()
    if not message:
        return jsonify(reply="Please type a message.", ok=False), 400
    return jsonify(reply=local_reply(message), ok=True)


# ---------------------------------------------------------------------------
# Demo: EA bot stats + live-ish indicator ticks
# ---------------------------------------------------------------------------
EA_BOTS = [
    {"id": "ea-01", "name": "Emerald Trend", "strategy": "Trend Following", "pair": "EUR/USD",
     "win_rate": 64, "trades": 1280, "profit": 18.4},
    {"id": "ea-02", "name": "Grid Phantom", "strategy": "Grid", "pair": "XAU/USD",
     "win_rate": 58, "trades": 3120, "profit": 22.1},
    {"id": "ea-03", "name": "Scalp Vortex", "strategy": "Scalping", "pair": "GBP/JPY",
     "win_rate": 61, "trades": 5400, "profit": 14.7},
]


@app.route("/api/ea")
def ea_stats():
    return jsonify(bots=EA_BOTS)


@app.route("/api/indicator")
def indicator_tick():
    """Generate a small series of pseudo price ticks for the live chart demo."""
    base = 1.0850
    ticks = [round(base + random.uniform(-0.0040, 0.0040), 5) for _ in range(40)]
    rsi = round(random.uniform(35, 70), 1)
    return jsonify(price=ticks[-1], series=ticks, rsi=rsi, ts=datetime.utcnow().isoformat())


# ---------------------------------------------------------------------------
# Merged portfolio data (rendered into the single index.html)
# ---------------------------------------------------------------------------
V2_STATS = [
    {"label": "Years Experience", "value": 9, "suffix": "+"},
    {"label": "Projects Delivered", "value": 120, "suffix": "+"},
    {"label": "Avg Strategy Win-Rate", "value": 62, "suffix": "%"},
    {"label": "Clients Worldwide", "value": 40, "suffix": "+"},
]

V2_SERVICES = [
    {"icon": "fi-ss-robot", "title": "EA Bots", "desc": "Automated MetaTrader EAs — trend, grid & scalping, 24/7."},
    {"icon": "fi-ss-chart-candlestick", "title": "Indicators", "desc": "Custom RSI, VWAP, harmonic & ML-signal indicators."},
    {"icon": "fi-ss-brain", "title": "AI Engineering", "desc": "LLM apps, chatbots & ML pipelines — production-ready."},
    {"icon": "fi-ss-laptop-code", "title": "Full-Stack", "desc": "Flask / FastAPI backends + modern responsive front-ends."},
    {"icon": "fi-ss-palette", "title": "UI / UX", "desc": "Premium interfaces with motion & micro-interactions."},
    {"icon": "fi-ss-gears", "title": "Automation", "desc": "Workflows, bots & integrations that save hours daily."},
]

V2_PRICING = [
    {"name": "Starter", "price": "$499", "period": "/ project", "featured": False,
     "features": ["1 indicator or script", "Basic backtest report", "2 revisions", "Email support"]},
    {"name": "Pro", "price": "$1,499", "period": "/ project", "featured": True,
     "features": ["Custom EA bot", "Risk-management suite", "Unlimited revisions", "Priority support", "30-day optimization"]},
    {"name": "Enterprise", "price": "Custom", "period": "", "featured": False,
     "features": ["Multi-strategy systems", "AI signal engine", "Dedicated engineer", "24/7 monitoring", "SLA & onboarding"]},
]

V2_TESTIMONIALS = [
    {"name": "David Chen", "role": "Prop Trader", "rating": 5,
     "quote": "Alex's EA transformed my trading — consistent, disciplined and profitable. The best investment I've made."},
    {"name": "Maria Lopez", "role": "Fund Manager", "rating": 5,
     "quote": "The AI signal engine is uncanny. It caught market moves I would have missed entirely."},
    {"name": "Sok Pisey", "role": "Startup Founder", "rating": 5,
     "quote": "Premium work, fast delivery, and a gorgeous UI. Our platform finally feels world-class."},
    {"name": "James Wright", "role": "Retail Trader", "rating": 5,
     "quote": "Clear communication and bulletproof code. My indicators just work, every single session."},
]

V2_POSTS = [
    {"tag": "Trading", "title": "Designing a Trend-Following EA That Survives Chop",
     "img": "gallery-charts.jpg", "date": "Aug 2026"},
    {"tag": "AI", "title": "Building a Production LLM Chatbot with Flask",
     "img": "gallery-ai.jpg", "date": "Jul 2026"},
    {"tag": "Design", "title": "Micro-Interactions That Make Interfaces Feel Alive",
     "img": "gallery-dashboard.jpg", "date": "Jun 2026"},
]


@app.route("/v2")
def index_v2():
    # Merged into the single portfolio — redirect home.
    return redirect("/")


# ---------------------------------------------------------------------------
# AI Suite — dedicated /ai page
# ---------------------------------------------------------------------------
AI_FEATURES = [
    {"icon": "fi-ss-game", "name": "AI Game Mode", "tag": "Basic", "status": "Beta",
     "desc": "A lightweight in-browser AI opponent for classic games — smart, instant, zero setup.",
     "tags": ["Minimax AI", "Snake", "Tic-Tac-Toe", "60fps"]},
    {"icon": "fi-ss-receipt", "name": "AI POS System", "tag": "Retail", "status": "Live",
     "desc": "An AI point-of-sale with smart checkout, inventory forecasting and voice orders.",
     "tags": ["Smart Checkout", "Inventory AI", "Voice Orders", "Receipts"]},
    {"icon": "fi-ss-user-robot", "name": "AI Agent", "tag": "Local", "status": "Beta",
     "desc": "A privacy-first local agent that automates tasks on your machine — no cloud, full control.",
     "tags": ["On-device", "Automation", "Private", "Scriptable"]},
    {"icon": "fi-ss-chart-candlestick", "name": "AI EA Trading", "tag": "Markets", "status": "Live",
     "desc": "AI Expert Advisors that learn market regimes and adapt entries & exits automatically.",
     "tags": ["Adaptive EAs", "Regime ML", "Risk Mgmt", "24/7"]},
    {"icon": "fi-ss-picture", "name": "AI Poster", "tag": "Design", "status": "Live",
     "desc": "Generate on-brand marketing posters from a prompt — multiple styles, instant PNG export.",
     "tags": ["Prompt to Poster", "Styles", "PNG Export", "Templates"]},
    {"icon": "fi-ss-message-bot", "name": "AI Chatbots", "tag": "Conversational", "status": "Live",
     "desc": "Custom chatbots trained on your data for support, sales and trading insights.",
     "tags": ["Custom Data", "Multi-channel", "Trading Insight", "Deploy Anywhere"]},
]


@app.route("/ai")
def ai_suite():
    # AI Suite is now a section (#suite) on the single portfolio — redirect there.
    return redirect("/#suite")


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
