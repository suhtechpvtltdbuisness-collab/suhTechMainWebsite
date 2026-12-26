/**
 * Request details for the Meta Lead event, which the SUH Tech API sends to the
 * Conversions API. It takes the request's metadata, never the form body.
 */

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

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** The submission's event ID from the browser, or a new one if it is missing or not a UUID. */
export function leadEventId(value) {
  return typeof value === "string" && UUID.test(value) ? value : crypto.randomUUID();
}

export function buildLeadMeta(request, eventId) {
  const { headers, cookies } = request;
  return {
    eventId,
    sourceUrl: sourceUrl(request),
    clientIp: (headers.get("x-forwarded-for")?.split(",")[0] || headers.get("x-real-ip") || "").trim(),
    userAgent: headers.get("user-agent"),
    fbp: cookies.get("_fbp")?.value,
    fbc: cookies.get("_fbc")?.value,
  };
}
