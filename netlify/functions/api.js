/**
 * Netlify Function — runtime twin of app.py
 * ========================================
 * Netlify has no Python functions runtime, so the dynamic Flask endpoints are
 * re-implemented here in JavaScript and routed to the same URLs via
 * `config.path` below. The page itself is pre-rendered at build time by
 * build_static.py.
 *
 * Keep this file and app.py in sync when editing either one:
 *   GET  /health          -> { status, time }
 *   POST /api/chat        -> { ok, reply }
 *   GET  /api/ea          -> { bots }
 *   GET  /api/indicator   -> { price, rsi, series, ts }
 */

const KNOWLEDGE = {
  hello: "Hello! I'm your portfolio assistant. Ask me about EA bots, trading indicators, or AI prompts.",
  hi: "Hi there! How can I help you explore this portfolio today?",
  ea: "My Expert Advisor (EA) bots run 24/7 on MetaTrader with trend-following and grid strategies, averaging ~62% win-rate in backtests.",
  bot: "I build automated trading bots for forex and crypto — scalping, grid, and mean-reversion styles, all backtested.",
  indicator: "I design custom indicators: RSI divergence, VWAP bands, harmonic patterns, and ML-based signal scoring.",
  ai: "I craft AI prompts for code, content, and analytics — including a prompt library you can browse in the AI Prompt section.",
  prompt: "Great prompts are specific, structured, and give examples. Check the AI Prompt section for ready-to-use templates.",
  trading: "My trading systems combine technical indicators with risk management — never risking more than 1-2% per trade.",
  experience: "I have several years building trading systems, AI tools, and full-stack apps. See the Experience timeline!",
  contact: "You can reach me through the contact form at the bottom of the page or via the social links.",
  skill: "Core skills: Python, Flask, MQL4/5, Pine Script, AI/ML, and modern front-end (HTML/CSS/JS).",
  location: "Based in Phnom Penh, Cambodia — available worldwide (remote).",
  thanks: "You're welcome! Anything else you'd like to know?",
}

const FALLBACKS = [
  "Interesting! Tell me more, or ask about EA bots, indicators, or AI prompts.",
  "I'm a demo assistant — try asking about 'trading', 'EA bots', or 'skills'.",
  "Let's explore! Check the Experience and AI Prompt sections for details.",
]

// Keys are alphabetical to match Flask's jsonify output (it sorts keys), so
// both backends emit byte-identical JSON.
const EA_BOTS = [
  { id: "ea-01", name: "Emerald Trend", pair: "EUR/USD", profit: 18.4, strategy: "Trend Following", trades: 1280, win_rate: 64 },
  { id: "ea-02", name: "Grid Phantom", pair: "XAU/USD", profit: 22.1, strategy: "Grid", trades: 3120, win_rate: 58 },
  { id: "ea-03", name: "Scalp Vortex", pair: "GBP/JPY", profit: 14.7, strategy: "Scalping", trades: 5400, win_rate: 61 },
]

/** Round like Python's round(x, dp) for display-grade demo numbers. */
const round = (value, decimals) => Number(value.toFixed(decimals))

const pick = (items) => items[Math.floor(Math.random() * items.length)]

/** Flask's jsonify sorts keys, so response objects below keep alphabetical keys. */
function json(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  })
}

function localReply(message) {
  const msg = message.toLowerCase()
  for (const [key, reply] of Object.entries(KNOWLEDGE)) {
    if (msg.includes(key)) return reply
  }
  if (message.includes("?")) {
    return (
      "Great question! For specifics on EA bots, indicators, or AI prompts, " +
      "browse the sections above — or ask about 'experience', 'skills', or 'contact'."
    )
  }
  return pick(FALLBACKS)
}

async function readMessage(req) {
  try {
    const data = await req.json()
    return String((data && data.message) || "").trim()
  } catch {
    // Mirrors Flask's request.get_json(silent=True) or {}
    return ""
  }
}

export default async (req) => {
  const { pathname } = new URL(req.url)

  if (pathname === "/health") {
    return json({ status: "ok", time: new Date().toISOString() })
  }

  if (pathname === "/api/chat") {
    if (req.method !== "POST") {
      return json({ error: "Method Not Allowed", ok: false }, 405)
    }
    const message = await readMessage(req)
    if (!message) {
      return json({ ok: false, reply: "Please type a message." }, 400)
    }
    return json({ ok: true, reply: localReply(message) })
  }

  if (pathname === "/api/ea") {
    return json({ bots: EA_BOTS })
  }

  if (pathname === "/api/indicator") {
    const base = 1.085
    const series = Array.from({ length: 40 }, () => round(base + (Math.random() * 0.008 - 0.004), 5))
    return json({
      price: series[series.length - 1],
      rsi: round(35 + Math.random() * 35, 1),
      series,
      ts: new Date().toISOString(),
    })
  }

  return json({ error: `Not found: ${pathname}`, ok: false }, 404)
}

export const config = {
  path: ["/api/*", "/health"],
}
