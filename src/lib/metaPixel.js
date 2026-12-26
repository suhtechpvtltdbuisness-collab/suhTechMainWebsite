/**
 * Meta Pixel (browser side).
 *
 * Every event gets one event ID, created once in the browser. The Pixel sends it to
 * Meta and to the Conversions API Gateway that is switched on for this Pixel in Events
 * Manager; the gateway sends the server copy with the same ID, so Meta counts the two
 * as one. Do not add another server-side PageView: it would be a second server event.
 */

/** Public value (it is in the page source). Set NEXT_PUBLIC_META_PIXEL_ID to change it. */
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || "1645508677262774";

/** A v4 UUID. The fallback covers older browsers and non-HTTPS pages without randomUUID. */
export function createEventId() {
  const c = globalThis.crypto;
  if (typeof c.randomUUID === "function") return c.randomUUID();
  const b = c.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (n) => n.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

/**
 * Inline base code for <head>: loads the Pixel and tracks the first PageView.
 * Later PageViews come from MetaEvents, so the Pixel's own history tracking is off
 * (disablePushState), and repeat PageViews are allowed (it drops them by default).
 *
 * autoConfig is off because it reads emails and phones from the page and the form: it sent
 * our own contact details as the visitor's, and form details without consent.
 */
export function pixelBaseCode(pixelId = META_PIXEL_ID) {
  return `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq.disablePushState = true;
fbq.allowDuplicatePageViews = true;
fbq('set', 'autoConfig', false, ${JSON.stringify(pixelId)});
fbq('init', ${JSON.stringify(pixelId)});
fbq('track', 'PageView', {}, { eventID: (${createEventId.toString()})() });
`;
}

/** Tracks one event. Pass eventId when the server also needs it; never reuse one. */
export function trackMeta(eventName, { params = {}, eventId = createEventId() } = {}) {
  try {
    globalThis.window?.fbq?.("track", eventName, params, { eventID: eventId });
  } catch {
    // Tracking must never break the page.
  }
  return eventId;
}

/**
 * Customer details for matching, normalised to Meta's rules. Empty values are left out.
 * The Pixel hashes them (SHA-256) in the browser before anything is sent.
 */
export function matchingData({ name, email, phone } = {}) {
  const names = String(name ?? "").trim().toLowerCase().split(/\s+/)
    .map((part) => part.replace(/[^\p{L}\p{M}\p{N}]/gu, "")).filter(Boolean);
  const digits = String(phone ?? "").replace(/\D/g, "").replace(/^0+/, "");
  const data = {
    em: String(email ?? "").trim().toLowerCase(),
    // The form takes 10-digit Indian numbers; Meta needs the country code.
    ph: digits.length === 10 ? `91${digits}` : digits,
    fn: names[0],
    ln: names.length > 1 ? names.at(-1) : "",
  };
  return Object.fromEntries(Object.entries(data).filter(([, value]) => value));
}

/** The Pixel ignores new customer details once it has some, so the old ones are removed first. */
function clearCustomer(fbq) {
  for (const pixel of fbq.getState?.().pixels ?? []) {
    if (pixel.id === META_PIXEL_ID) Object.assign(pixel, { userData: {}, alternateUserData: {}, censoredUserDataFormat: {} });
  }
}

/**
 * Tracks a Lead. Call it only after a successful submission. Pass customer details only
 * with the visitor's consent; they go with this one event, not with later ones.
 */
export function trackLead(eventId, customer = null) {
  const fbq = globalThis.window?.fbq;
  try {
    if (fbq) clearCustomer(fbq);
    if (fbq && customer) fbq("init", META_PIXEL_ID, matchingData(customer));
  } catch {
    // The Lead below is still sent, without the extra details.
  }
  trackMeta("Lead", { eventId });
  try {
    if (fbq) clearCustomer(fbq);
  } catch {
    // Tracking must never break the page.
  }
  return eventId;
}
