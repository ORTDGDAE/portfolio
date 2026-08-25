/**
 * Contract tests for the Netlify Function in netlify/functions/api.js.
 *
 * The function is the runtime twin of app.py, so these assertions pin the
 * response contract the front-end (static/js/main.js) depends on.
 * Run with:  npm test     (or: node --test tests/)
 */

import assert from "node:assert/strict"
import { test } from "node:test"

import handler, { config } from "../netlify/functions/api.js"

const call = (path, init) => handler(new Request(`https://example.test${path}`, init))
const jsonOf = async (res) => ({ status: res.status, body: await res.json() })

test("routes itself to the Flask URLs", () => {
  assert.deepEqual(config.path, ["/api/*", "/health"])
})

test("GET /health reports ok", async () => {
  const { status, body } = await jsonOf(await call("/health"))
  assert.equal(status, 200)
  assert.equal(body.status, "ok")
  assert.ok(!Number.isNaN(Date.parse(body.time)), "time should be an ISO timestamp")
})

test("GET /api/ea returns the three EA bots", async () => {
  const { status, body } = await jsonOf(await call("/api/ea"))
  assert.equal(status, 200)
  assert.deepEqual(
    body.bots.map((b) => b.id),
    ["ea-01", "ea-02", "ea-03"],
  )
  assert.equal(body.bots[0].name, "Emerald Trend")
  assert.equal(body.bots[1].win_rate, 58)
  assert.equal(body.bots[2].profit, 14.7)
})

test("GET /api/indicator returns a 40-tick series", async () => {
  const { status, body } = await jsonOf(await call("/api/indicator"))
  assert.equal(status, 200)
  assert.deepEqual(Object.keys(body).sort(), ["price", "rsi", "series", "ts"])
  assert.equal(body.series.length, 40)
  assert.equal(body.price, body.series.at(-1), "price must be the last tick")
  for (const tick of body.series) {
    assert.ok(tick >= 1.081 && tick <= 1.089, `tick out of range: ${tick}`)
    const decimals = String(tick).split(".")[1]?.length ?? 0
    assert.ok(decimals <= 5, `tick has more than 5 decimals: ${tick}`)
  }
  assert.ok(body.rsi >= 35 && body.rsi <= 70, `rsi out of range: ${body.rsi}`)
})

test("POST /api/chat answers from the knowledge base", async () => {
  const cases = {
    hello: "Hello! I'm your portfolio assistant. Ask me about EA bots, trading indicators, or AI prompts.",
    ea: "My Expert Advisor (EA) bots run 24/7 on MetaTrader with trend-following and grid strategies, averaging ~62% win-rate in backtests.",
    skill: "Core skills: Python, Flask, MQL4/5, Pine Script, AI/ML, and modern front-end (HTML/CSS/JS).",
    location: "Based in Phnom Penh, Cambodia — available worldwide (remote).",
  }
  for (const [message, reply] of Object.entries(cases)) {
    const { status, body } = await jsonOf(
      await call("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message }),
      }),
    )
    assert.equal(status, 200)
    assert.deepEqual(body, { ok: true, reply })
  }
})

test("POST /api/chat falls back to the question reply", async () => {
  // NB: the knowledge base matches on substrings, so "something unrelated"
  // would hit the "hi" key (hi ⊂ "something") — same as app.py's local_reply.
  const { body } = await jsonOf(
    await call("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: "what about xyz?" }),
    }),
  )
  assert.equal(body.ok, true)
  assert.match(body.reply, /^Great question! For specifics on EA bots/)
})

test("POST /api/chat picks one of the three fallbacks", async () => {
  const seen = new Set()
  for (let i = 0; i < 120; i += 1) {
    const { body } = await jsonOf(
      await call("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: "zzzz qqqq" }),
      }),
    )
    seen.add(body.reply)
  }
  assert.equal(seen.size, 3, "expected all three fallback replies over 120 calls")
})

test("POST /api/chat rejects an empty message with 400", async () => {
  const { status, body } = await jsonOf(
    await call("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ message: "   " }),
    }),
  )
  assert.equal(status, 400)
  assert.deepEqual(body, { ok: false, reply: "Please type a message." })
})

test("POST /api/chat tolerates a malformed body", async () => {
  const { status, body } = await jsonOf(
    await call("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "not json",
    }),
  )
  assert.equal(status, 400)
  assert.deepEqual(body, { ok: false, reply: "Please type a message." })
})

test("GET /api/chat is method not allowed", async () => {
  const { status, body } = await jsonOf(await call("/api/chat"))
  assert.equal(status, 405)
  assert.equal(body.ok, false)
})

test("unknown API paths 404 as JSON", async () => {
  const { status, body } = await jsonOf(await call("/api/nope"))
  assert.equal(status, 404)
  assert.deepEqual(body, { error: "Not found: /api/nope", ok: false })
})
