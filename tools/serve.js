#!/usr/bin/env node
"use strict";

// Serves dist/ for local testing, including from a phone on the same network:
//   npm run build && npm run serve        # http://localhost:8080
//   PORT=9000 npm run serve

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..", "dist");
const PORT = Number(process.env.PORT || 8080);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};

if (!fs.existsSync(ROOT)) {
  console.error("dist/ is missing; run npm run build first.");
  process.exit(1);
}

http
  .createServer((request, response) => {
    let decoded;
    try {
      const url = new URL(request.url, "http://localhost");
      decoded = decodeURIComponent(url.pathname);
    } catch (_) {
      response.writeHead(400, { "content-type": "text/plain; charset=utf-8" }).end("Bad request");
      return;
    }
    if (decoded.includes("\0")) {
      response.writeHead(400, { "content-type": "text/plain; charset=utf-8" }).end("Bad request");
      return;
    }
    let file = path.resolve(ROOT, "." + (decoded.startsWith("/") ? decoded : "/" + decoded));
    if (file !== ROOT && !file.startsWith(ROOT + path.sep)) {
      response.writeHead(403, { "content-type": "text/plain; charset=utf-8" }).end("Forbidden");
      return;
    }
    try {
      if (fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    } catch (_) {
      // Missing or unreadable paths fall through to readFile -> 404.
    }
    fs.readFile(file, (error, body) => {
      if (error) {
        response.writeHead(404, { "content-type": "text/plain; charset=utf-8" }).end("Not found");
        return;
      }
      response.writeHead(200, { "content-type": TYPES[path.extname(file).toLowerCase()] || "application/octet-stream" });
      response.end(body);
    });
  })
  .listen(PORT, () => console.log(`Serving dist/ at http://localhost:${PORT}`));
