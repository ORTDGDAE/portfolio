#!/usr/bin/env node
/**
 * Prove netlify/functions/api.js still agrees with app.py.
 *
 * Compares the live JavaScript function against tests/fixtures/flask_expected.json,
 * which is a recording of what Flask actually returns (regenerate it with
 * `python3 scripts/dump_flask_expected.py` after editing app.py).
 *
 *     npm run test:parity
 */

import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const here = dirname(fileURLToPath(import.meta.url))
const repo = join(here, "..")

const expected = JSON.parse(readFileSync(join(repo, "tests/fixtures/flask_expected.json"), "utf8"))
const { default: handler, config } = await import(join(repo, "netlify/functions/api.js"))

const origin = "https://example.netlify.app"
const call = (path, init) => handler(new Request(`${origin}${path}`, init))
const chat = (message) =>
  call("/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ message }),
  })
const jsonOf = async (res) => ({ status: res.status, json: await res.json() })

let passed = 0
const check = async (label, fn) => {
  await fn()
  passed += 1
  console.log(`  ok  ${label}`)
}

console.log("Checking netlify/functions/api.js against app.py …\n")

await check(`config.path routes ${JSON.stringify(config.path)}`, async () => {
  assert.deepEqual(config.path, ["/api/*", "/health"])
})

await check("/api/ea matches Flask byte-for-byte", async () => {
  const got = await jsonOf(await call("/api/ea"))
  assert.equal(got.status, expected.ea.status)
  assert.equal(JSON.stringify(got.json), JSON.stringify(expected.ea.json))
})

for (const [key, want] of Object.entries(expected.chat_by_key)) {
  await check(`/api/chat "${key}" matches Flask`, async () => {
    const got = await jsonOf(await chat(key))
    assert.equal(got.status, want.status)
    assert.deepEqual(got.json, want.json)
  })
}

await check(`/api/chat "${expected.chat_question.message}" -> question reply`, async () => {
  const got = await jsonOf(await chat(expected.chat_question.message))
  assert.equal(got.json.reply, expected.chat_question.reply)
})

await check(`/api/chat fallback pool is the same ${expected.chat_fallback_pool.length} replies`, async () => {
  const seen = new Set()
  for (let i = 0; i < 400; i += 1) {
    seen.add((await jsonOf(await chat(expected.chat_fallback_probe))).json.reply)
  }
  assert.deepEqual([...seen].sort(), expected.chat_fallback_pool)
})

for (const name of ["chat_empty", "chat_badjson"]) {
  await check(`/api/chat ${name.replace("chat_", "")} -> ${expected[name].status}`, async () => {
    const got = await jsonOf(
      await call("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: name === "chat_empty" ? JSON.stringify({ message: "" }) : "not json",
      }),
    )
    assert.equal(got.status, expected[name].status)
    assert.deepEqual(got.json, expected[name].json)
  })
}

await check(`GET /api/chat -> ${expected.chat_get_status}`, async () => {
  assert.equal((await call("/api/chat")).status, 405)
})

await check(`GET /api/nope -> ${expected.unknown_api_status}`, async () => {
  assert.equal((await call("/api/nope")).status, expected.unknown_api_status)
})

await check(`/health -> ${JSON.stringify(expected.health)}`, async () => {
  const got = await jsonOf(await call("/health"))
  assert.equal(got.status, 200)
  assert.deepEqual(Object.keys(got.json).sort(), expected.health.keys)
  assert.equal(got.json.status, expected.health.status_value)
})

await check("/api/indicator shape matches Flask", async () => {
  const got = await jsonOf(await call("/api/indicator"))
  const want = expected.indicator
  assert.equal(got.status, 200)
  assert.deepEqual(Object.keys(got.json).sort(), want.keys)
  assert.equal(got.json.series.length, want.series_length)
  assert.equal(got.json.price === got.json.series.at(-1), want.price_is_last_tick)
  const decimals = (x) => (String(x).split(".")[1] ?? "").length
  const maxDp = Math.max(...[...got.json.series, got.json.price, got.json.rsi].map(decimals))
  assert.ok(maxDp <= want.max_decimals, `more than ${want.max_decimals} decimals: ${maxDp}`)
  const [lo, hi] = want.rsi_range
  assert.ok(got.json.rsi >= lo && got.json.rsi <= hi, `rsi out of range: ${got.json.rsi}`)
})

console.log(`\nParity OK — ${passed} checks agree with app.py`)
