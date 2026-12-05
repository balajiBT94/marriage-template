/**
 * LOCAL TESTING ONLY.
 * A tiny stand-in for the Google Apps Script endpoint, used by the Playwright
 * journey test and for quick manual testing. It writes submissions to
 * .tmp/rsvp-received.jsonl and never talks to Google.
 *
 * Usage: node scripts/mock-rsvp-server.mjs
 * Then:  VITE_RSVP_ENDPOINT=http://127.0.0.1:8787 npm run dev
 */
import { createServer } from "node:http";
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

const PORT = Number(process.env.MOCK_RSVP_PORT || 8787);
const DIR = path.resolve(".tmp");
await mkdir(DIR, { recursive: true });
const LOG = path.join(DIR, "rsvp-received.jsonl");

const allowedOrigins = new Set([
  "http://127.0.0.1:5173",
  "http://localhost:5173",
  "http://127.0.0.1:4173",
  "http://localhost:4173",
]);

const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Max-Age": "86400",
    });
    res.end();
    return;
  }

  if (req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, service: "mock-wedding-rsvp", version: 1 }));
    return;
  }

  if (req.method !== "POST") {
    res.writeHead(405, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Method not allowed" }));
    return;
  }

  let raw = "";
  for await (const chunk of req) raw += chunk;
  if (raw.length > 8000) {
    res.writeHead(413, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Payload too large" }));
    return;
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    res.writeHead(400, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Invalid JSON" }));
    return;
  }

  // A deliberately small mirror of the Apps Script validation.
  if (body.website) {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, reference: "" }));
    return;
  }
  if (!body.name || String(body.name).trim().length < 2) {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Please share a name.", code: "INVALID_NAME" }));
    return;
  }
  if (body.attending !== "yes" && body.attending !== "no") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Invalid attendance.", code: "INVALID_ATTENDANCE" }));
    return;
  }
  if (Number(body.elapsedMs) < 2500) {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Submitted too quickly.", code: "TOO_FAST" }));
    return;
  }

  const record = {
    receivedAt: new Date().toISOString(),
    name: String(body.name).trim().slice(0, 80),
    phone: String(body.phone || "").slice(0, 20),
    attending: body.attending,
    attendees: body.attending === "yes" ? Math.min(10, Math.max(1, Math.floor(Number(body.attendees) || 1))) : 0,
    message: String(body.message || "").slice(0, 600),
    inviteUrl: String(body.inviteUrl || ""),
  };
  await appendFile(LOG, JSON.stringify(record) + "\n");

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(
    JSON.stringify({
      ok: true,
      reference: `MOCK-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    }),
  );
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Mock RSVP endpoint: http://127.0.0.1:${PORT}`);
  console.log(`Submissions log: ${LOG}`);
});
