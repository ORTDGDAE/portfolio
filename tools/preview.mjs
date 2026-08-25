#!/usr/bin/env node
/**
 * Local stand-in for Netlify's request routing.
 *
 * Serves the built site from public/ and routes the function paths to the
 * real handler in netlify/functions/api.js, so you can click through exactly
 * what a deploy would serve — without the Netlify CLI or an account.
 * (For full fidelity, including bundling and env vars, use `netlify dev`.)
 *
 *     npm run build && npm run preview     ->  http://localhost:8888
 */

import { createServer } from "node:http"
import { readFile } from "node:fs/promises"
import { extname, join, normalize } from "node:path"
import { dirname } from "node:path"
import { fileURLToPath } from "node:url"

const repo = join(dirname(fileURLToPath(import.meta.url)), "..")
const publishDir = join(repo, "public")
const port = Number(process.env.PORT ?? 8888)

const { default: handler, config } = await import(join(repo, "netlify/functions/api.js"))

const TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpg": "image/jpeg",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".mp4": "video/mp4",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
}

/** Minimal matcher for the URLPatterns this project declares ("/health", "/api/*"). */
const patterns = (Array.isArray(config.path) ? config.path : [config.path]).map((pattern) => ({
  pattern,
  prefix: pattern.endsWith("/*") ? pattern.slice(0, -1) : null,
}))
const matchesFunction = (pathname) =>
  patterns.some(({ pattern, prefix }) => (prefix ? pathname.startsWith(prefix) : pathname === pattern))

// Mirrors the [[redirects]] in netlify.toml.
const REDIRECTS = { "/v2": "/", "/ai": "/#suite" }

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`)
  const pathname = decodeURIComponent(url.pathname)

  if (REDIRECTS[pathname]) {
    res.writeHead(301, { location: REDIRECTS[pathname] }).end()
    return
  }

  if (matchesFunction(pathname)) {
    const response = await handler(new Request(`${url.origin}${req.url}`, {
      method: req.method,
      headers: req.headers,
      body: ["GET", "HEAD"].includes(req.method) ? undefined : req,
      duplex: "half",
    }))
    res.writeHead(response.status, Object.fromEntries(response.headers))
    res.end(Buffer.from(await response.arrayBuffer()))
    return
  }

  const relative = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "")
  const filePath = join(publishDir, normalize(relative))
  if (!filePath.startsWith(publishDir)) {
    res.writeHead(403).end("Forbidden")
    return
  }
  try {
    const body = await readFile(filePath)
    res.writeHead(200, { "content-type": TYPES[extname(filePath)] ?? "application/octet-stream" })
    res.end(body)
  } catch {
    res.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("404 Not Found")
  }
})

server.listen(port, "0.0.0.0", () => {
  console.log(`Preview of the Netlify output on http://localhost:${port}`)
  console.log(`  static    : ${publishDir}`)
  console.log(`  functions : ${patterns.map((p) => p.pattern).join(", ")}`)
})
