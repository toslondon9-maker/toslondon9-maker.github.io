const PAYPAL_API = "https://api-m.paypal.com";

function safeEqual(left, right) {
  if (typeof left !== "string" || typeof right !== "string" || left.length !== right.length) return false;
  let mismatch = 0;
  for (let i = 0; i < left.length; i += 1) mismatch |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return mismatch === 0;
}

async function paypalAccessToken(env, fetchImpl = fetch) {
  if (!env.PAYPAL_CLIENT_ID || !env.PAYPAL_CLIENT_SECRET) throw new Error("paypal_not_configured");
  const credentials = btoa(env.PAYPAL_CLIENT_ID + ":" + env.PAYPAL_CLIENT_SECRET);
  const response = await fetchImpl(PAYPAL_API + "/v1/oauth2/token", {
    method: "POST",
    headers: { authorization: "Basic " + credentials, "content-type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data?.access_token) throw new Error("paypal_auth_failed");
  return data.access_token;
}

export async function verifyPayPalWebhook(request, event, env, fetchImpl = fetch) {
  const webhookId = env.PAYPAL_WEBHOOK_ID;
  if (!webhookId) throw new Error("paypal_webhook_not_configured");
  const names = {
    transmissionId: "paypal-transmission-id",
    transmissionTime: "paypal-transmission-time",
    certUrl: "paypal-cert-url",
    authAlgo: "paypal-auth-algo",
    transmissionSig: "paypal-transmission-sig",
  };
  const headers = Object.fromEntries(Object.entries(names).map(([key, name]) => [key, request.headers.get(name)]));
  if (Object.values(headers).some((value) => !value)) throw new Error("paypal_headers_missing");
  const token = await paypalAccessToken(env, fetchImpl);
  const response = await fetchImpl(PAYPAL_API + "/v1/notifications/verify-webhook-signature", {
    method: "POST",
    headers: { authorization: "Bearer " + token, "content-type": "application/json" },
    body: JSON.stringify({
      auth_algo: headers.authAlgo,
      cert_url: headers.certUrl,
      transmission_id: headers.transmissionId,
      transmission_sig: headers.transmissionSig,
      transmission_time: headers.transmissionTime,
      webhook_id: webhookId,
      webhook_event: event,
    }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.verification_status !== "SUCCESS") throw new Error("paypal_signature_invalid");
  return true;
}

export async function forwardVerifiedPayPalEvent(event, env, fetchImpl = fetch) {
  const response = await fetchImpl(env.GOOGLE_APPS_SCRIPT_EXEC_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "paypal_webhook", event, gatewaySecret: env.LEAD_CAPTURE_SHARED_SECRET }),
  });
  const result = await response.json().catch(() => null);
  return result?.ok === true && result?.stored === true
    ? { ok: true, stored: true, duplicate: result.duplicate === true }
    : { ok: false, code: "upstream_unavailable" };
}

export async function handlePayPalWebhook(request, env, fetchImpl = fetch) {
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!request.headers.get("content-type")?.toLowerCase().includes("application/json")) return new Response("Unsupported media type", { status: 415 });
  const length = Number(request.headers.get("content-length"));
  if (Number.isFinite(length) && length > 65_536) return new Response("Payload too large", { status: 413 });
  let event;
  try {
    const raw = await request.text();
    if (raw.length > 65_536) return new Response("Payload too large", { status: 413 });
    event = JSON.parse(raw);
  } catch { return new Response("Invalid payload", { status: 400 }); }
  if (!event || typeof event.id !== "string" || typeof event.event_type !== "string" || !event.resource || typeof event.resource !== "object") return new Response("Invalid event", { status: 400 });
  const accepted = ["PAYMENT.CAPTURE.COMPLETED", "PAYMENT.CAPTURE.REFUNDED", "PAYMENT.CAPTURE.REVERSED"];
  if (!accepted.includes(event.event_type)) return new Response("Event ignored", { status: 200 });
  try {
    await verifyPayPalWebhook(request, event, env, fetchImpl);
    const result = await forwardVerifiedPayPalEvent(event, env, fetchImpl);
    return new Response(JSON.stringify(result), { status: result.ok ? 200 : 503, headers: { "content-type": "application/json" } });
  } catch {
    return new Response(JSON.stringify({ ok: false, code: "verification_or_storage_failed" }), { status: 503, headers: { "content-type": "application/json" } });
  }
}
