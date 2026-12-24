/**
 * Meta Conversions API (server-side only: never import this from a client component).
 *
 * Sends the Lead event for a contact form submission. It takes the request's
 * metadata, never the form body, so no name, email, phone or message can reach Meta.
 */
const GRAPH_URL = "https://graph.facebook.com/v25.0";
const TIMEOUT_MS = 5000;

/** Page the form was sent from, without query string or hash (they can carry personal data). */
function sourceUrl(request) {
  const { origin, host } = new URL(request.url);
  const siteHost = request.headers.get("host") || host;
  try {
    const page = new URL(request.headers.get("referer"));
    if (page.host === siteHost) return page.origin + page.pathname;
  } catch {
    // No usable referer: fall back to the site itself.
  }
  return `${origin}/`;
}

/** Reads what the event needs from the request. Call it before the response is sent. */
export function buildLeadEvent(request, eventId) {
  const { headers, cookies } = request;
  const userData = {
    client_ip_address: (headers.get("x-forwarded-for")?.split(",")[0] || headers.get("x-real-ip") || "").trim(),
    client_user_agent: headers.get("user-agent"),
    fbp: cookies.get("_fbp")?.value,
    fbc: cookies.get("_fbc")?.value,
  };

  return {
    event_name: "Lead",
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    event_source_url: sourceUrl(request),
    action_source: "website",
    user_data: Object.fromEntries(Object.entries(userData).filter(([, value]) => value)),
  };
}

/** Sends one event, without retries. Never throws: tracking must not affect the form. */
export async function sendMetaEvent(event) {
  const datasetId = process.env.META_DATASET_ID?.trim();
  const accessToken = process.env.META_CAPI_ACCESS_TOKEN?.trim();
  const testEventCode = process.env.META_TEST_EVENT_CODE?.trim();

  if (!datasetId || !accessToken) {
    console.warn("[meta-capi] Lead not sent: META_DATASET_ID or META_CAPI_ACCESS_TOKEN is not set");
    return;
  }

  try {
    const response = await fetch(`${GRAPH_URL}/${datasetId}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // The token goes in the body so it never appears in a logged URL.
      body: JSON.stringify({
        data: [event],
        access_token: accessToken,
        ...(testEventCode && { test_event_code: testEventCode }),
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      const { error } = await response.json().catch(() => ({}));
      console.error(
        `[meta-capi] Lead ${event.event_id} rejected: HTTP ${response.status}, code ${error?.code ?? "?"}, subcode ${error?.error_subcode ?? "-"}, trace ${error?.fbtrace_id ?? "-"}`,
      );
    }
  } catch (error) {
    console.error(`[meta-capi] Lead ${event.event_id} failed: ${error.name}`);
  }
}
