import { META_PIXEL_ID, isHashed, sha256 } from "./metaShared.js";

// Server-side Meta Conversions API. Needs META_CAPI_ACCESS_TOKEN (see .env.example).
export const ALLOWED_EVENTS = ["PageView", "Lead", "Contact"];
const HASH_FIELDS = ["em", "ph", "fn", "ln", "country"];

export function clientIp(headers) {
  const fwd = headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : headers.get("x-real-ip") || "").trim() || undefined;
}

export function readCookie(header, name) {
  const m = String(header || "").match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : undefined;
}

/** Build one Conversions API event from the browser payload + request metadata. */
export async function buildEvent({ body, ip, userAgent, cookies }) {
  const user = {};
  for (const k of HASH_FIELDS) {
    const v = body.user?.[k];
    if (typeof v === "string" && isHashed(v)) user[k] = v.toLowerCase(); // only accept hashes
  }
  const externalId = body.external_id || readCookie(cookies, "suh_eid");
  if (externalId) user.external_id = await sha256(String(externalId));
  if (ip) user.client_ip_address = ip;
  if (userAgent) user.client_user_agent = userAgent;
  const fbp = readCookie(cookies, "_fbp") || body.fbp;
  const fbc = readCookie(cookies, "_fbc") || body.fbc;
  if (fbp) user.fbp = fbp;
  if (fbc) user.fbc = fbc;

  return {
    event_name: body.event_name,
    event_time: Math.floor(Date.now() / 1000),
    event_id: body.event_id,
    event_source_url: body.event_source_url,
    action_source: "website",
    user_data: user,
  };
}

export async function sendToMeta(event, { token = process.env.META_CAPI_ACCESS_TOKEN, fetchImpl = fetch } = {}) {
  if (!token) return { skipped: true };
  const base = process.env.META_GRAPH_URL || "https://graph.facebook.com/v21.0";
  const payload = { data: [event] };
  if (process.env.META_TEST_EVENT_CODE) payload.test_event_code = process.env.META_TEST_EVENT_CODE;
  const res = await fetchImpl(`${base}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Meta HTTP ${res.status}`);
  return data;
}
