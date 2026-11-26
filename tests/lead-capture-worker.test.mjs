import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import app, { readBodyLimited } from "../backend/lead-capture/src/index.mjs";
import { forwardLead } from "../backend/lead-capture/src/upstream.mjs";

const origin = "https://toslondon9-maker.github.io";
const validLead = {
  submissionId: "9d5e99a1-8280-4e41-89ac-4e2e051569d2", submittedAtMs: Date.now() - 3_000,
  firstName: "Ada", surname: "Lovelace", email: "ada@example.test", whatsapp: "+34611223345",
  goal: "Build a calmer daily practice.", difficulty: "I lose focus when I am busy.", consent: true,
  emailMarketing: false,
  sourcePage: "/start-free/", language: "en", website: "",
};
const env = {
  ALLOWED_ORIGINS: origin,
  GOOGLE_APPS_SCRIPT_EXEC_URL: "https://script.google.com/macros/s/example/exec",
  LEAD_CAPTURE_SHARED_SECRET: "test-secret",
  LEAD_RATE_LIMITER: { limit: async () => ({ success: true }) },
};
function request(path, options = {}) {
  const { headers = {}, ...rest } = options;
  return new Request(`https://worker.example${path}`, { ...rest, headers: { origin, ...headers } });
}

test("lead Worker returns exact-origin CORS and never wildcard CORS", async () => {
  const response = await app.fetch(request("/lead", { method: "OPTIONS" }), env);
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
  assert.equal(response.headers.get("Vary"), "Origin");
  assert.notEqual(response.headers.get("Access-Control-Allow-Origin"), "*");
  assert.match(response.headers.get("Access-Control-Expose-Headers") ?? "", /X-Request-ID/);
});

test("every POST response has a request ID and logs no lead data", async () => {
  const logs = [];
  const originalLog = console.log;
  console.log = (value) => logs.push(String(value));
  try {
    const response = await app.fetch(request("/lead", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }), env);
    const requestId = response.headers.get("X-Request-ID");
    assert.match(requestId ?? "", /^[0-9a-f-]{20,}$/i);
    assert.match(logs[0] ?? "", /invalid/);
    const event = JSON.parse(logs[0]);
    assert.deepEqual(Object.keys(event).sort(), ["outcome", "requestId", "status", "timestamp"].sort());
    assert.equal(event.requestId, requestId);
    assert.equal(event.status, 400);
    assert.equal(/Ada|Lovelace|ada@example|34611223345|Build a calmer|lose focus|test-secret/.test(logs.join(" ")), false);
  } finally { console.log = originalLog; }
});

test("rate-limited and origin-rejected POSTs carry classified request IDs", async () => {
  const limited = await app.fetch(request("/lead", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }), { ...env, LEAD_RATE_LIMITER: { limit: async () => ({ success: false }) } });
  assert.equal(limited.status, 429);
  assert.match(limited.headers.get("X-Request-ID") ?? "", /^[0-9a-f-]{20,}$/i);
  const blocked = await app.fetch(new Request("https://worker.example/lead", { method: "POST", headers: { origin: "https://example.invalid", "content-type": "application/json" }, body: "{}" }), env);
  assert.equal(blocked.status, 403);
  assert.match(blocked.headers.get("X-Request-ID") ?? "", /^[0-9a-f-]{20,}$/i);
});

test("accepted registration keeps its existing success response", async () => {
  const originalFetch = globalThis.fetch;
  const logs = [];
  const originalLog = console.log;
  globalThis.fetch = async () => new Response(JSON.stringify({ ok: true, stored: true, notification: "sent" }), { headers: { "content-type": "application/json" } });
  console.log = (value) => logs.push(String(value));
  try {
    const response = await app.fetch(request("/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(validLead) }), env);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, stored: true, notification: "sent" });
    assert.match(response.headers.get("X-Request-ID") ?? "", /^[0-9a-f-]{20,}$/i);
    assert.match(logs[0] ?? "", /accepted/);
    assert.equal(/Ada|Lovelace|ada@example|34611223345|Build a calmer|lose focus|test-secret/.test(logs.join(" ")), false);
  } finally { globalThis.fetch = originalFetch; console.log = originalLog; }
});

for (const field of ["goal", "difficulty"]) {
  test(`Worker accepts blank ${field} and forwards to Apps Script`, async () => {
    const originalFetch = globalThis.fetch;
    let calls = 0;
    globalThis.fetch = async () => {
      calls += 1;
      return new Response(JSON.stringify({ ok: true, stored: true, notification: "pending" }), { headers: { "content-type": "application/json" } });
    };
    try {
      const response = await app.fetch(request("/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...validLead, [field]: "   " }),
      }), env);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { ok: true, stored: true, notification: "pending" });
      assert.match(response.headers.get("X-Request-ID") ?? "", /^[0-9a-f-]{20,}$/i);
      assert.equal(calls, 1);
    } finally { globalThis.fetch = originalFetch; }
  });
}

test("lead Worker rejects missing secrets, oversized bodies and disallowed origins safely", async () => {
  const blocked = await app.fetch(new Request("https://worker.example/lead", { method: "POST", headers: { origin: "https://example.invalid" } }), env);
  assert.equal(blocked.status, 403);
  const unavailable = await app.fetch(request("/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(validLead) }), { ...env, LEAD_CAPTURE_SHARED_SECRET: "" });
  assert.deepEqual(await unavailable.json(), { ok: false, code: "unavailable" });
  const oversized = await app.fetch(request("/lead", { method: "POST", headers: { "content-type": "application/json" }, body: "x".repeat(8_193) }), env);
  assert.equal(oversized.status, 413);
});

test("streamed bodies are cancelled as soon as they exceed the request limit", async () => {
  let cancelled = false;
  const request = { body: new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(8_000)); controller.enqueue(new Uint8Array(300)); },
    cancel() { cancelled = true; },
  }) };
  await assert.rejects(() => readBodyLimited(request));
  assert.equal(cancelled, true);
});

test("Worker forwards one valid request and accepts a stored pending-notification result", async () => {
  let calls = 0;
  const result = await forwardLead(validLead, env, async (_url, init) => {
    calls += 1;
    assert.match(init.body, /gatewaySecret/);
    return new Response(JSON.stringify({ ok: true, stored: true, notification: "pending" }), { headers: { "content-type": "application/json" } });
  });
  assert.deepEqual(result, { ok: true, stored: true, notification: "pending" });
  assert.equal(calls, 1);
});

test("upstream timeout aborts one request without retrying", async () => {
  let calls = 0;
  const result = await forwardLead(validLead, env, async (_url, init) => {
    calls += 1;
    return new Promise((_, reject) => init.signal.addEventListener("abort", () => reject(new Error("aborted"))));
  }, 1).catch(() => ({ ok: false }));
  assert.deepEqual(result, { ok: false });
  assert.equal(calls, 1);
});

test("Worker rejects a rate-limited request before forwarding", async () => {
  const response = await app.fetch(request("/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(validLead) }), { ...env, LEAD_RATE_LIMITER: { limit: async () => ({ success: false }) } });
  assert.equal(response.status, 429);
  assert.deepEqual(await response.json(), { ok: false, code: "unavailable" });
});

test("production Worker configuration preserves the required rate-limit binding", () => {
  const config = readFileSync(new URL("../backend/lead-capture/wrangler.jsonc", import.meta.url), "utf8");
  assert.match(config, /"ratelimits"\s*:\s*\[/);
  assert.match(config, /"name"\s*:\s*"LEAD_RATE_LIMITER"/);
  assert.match(config, /"namespace_id"\s*:\s*"1001"/);
  assert.match(config, /"limit"\s*:\s*5/);
  assert.match(config, /"period"\s*:\s*60/);
});

test("production Worker configuration allowlists both custom-domain variants and the legacy Pages origin", () => {
  const config = readFileSync(new URL("../backend/lead-capture/wrangler.jsonc", import.meta.url), "utf8");
  for (const origin of ["https://toslondon9-maker.github.io", "https://unleashyourpowerwithtariq.com", "https://www.unleashyourpowerwithtariq.com"]) {
    assert.match(config, new RegExp(origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});

test("Worker accepts CORS preflight from each production origin", async () => {
  const origins = [origin, "https://unleashyourpowerwithtariq.com", "https://www.unleashyourpowerwithtariq.com"];
  for (const allowed of origins) {
    const response = await app.fetch(new Request("https://worker.example/lead", { method: "OPTIONS", headers: { origin: allowed } }), { ...env, ALLOWED_ORIGINS: origins.join(",") });
    assert.equal(response.status, 204);
    assert.equal(response.headers.get("Access-Control-Allow-Origin"), allowed);
  }
});


test("affiliate application endpoint validates, forwards and confirms saved submissions", async () => {
  const originalFetch = globalThis.fetch;
  let forwarded = null;
  globalThis.fetch = async (_url, init) => {
    forwarded = JSON.parse(init.body);
    return new Response(JSON.stringify({ ok: true, stored: true, notification: "sent" }), { headers: { "content-type": "application/json" } });
  };
  const application = {
    type: "affiliate_application", submissionId: "9d5e99a1-8280-4e41-89ac-4e2e051569d2",
    firstName: "Tariq", surname: "Test", email: "tariq@example.test",
    partnerType: "Affiliate referral partner", whatsapp: "+34611223345",
    platform: "https://example.test", organisation: "UYP",
    plan: "I will share with my community.", terms: true, website: ""
  };
  try {
    const response = await app.fetch(request("/affiliate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(application) }), env);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true, stored: true, notification: "sent" });
    assert.equal(forwarded.type, "affiliate_application");
    const invalid = await app.fetch(request("/affiliate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...application, terms: false }) }), env);
    assert.equal(invalid.status, 400);
  } finally { globalThis.fetch = originalFetch; }
});
