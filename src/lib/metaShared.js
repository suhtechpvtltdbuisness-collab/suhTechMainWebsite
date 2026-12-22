// Shared by the browser and the server: normalisation + SHA-256 hashing of
// customer information parameters, following Meta's Conversions API rules.

export const META_PIXEL_ID = "2168624320755640";

const HASHED = /^[a-f0-9]{64}$/i;
export const isHashed = (v) => typeof v === "string" && HASHED.test(v);

export async function sha256(value) {
  const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Trim + lowercase. */
export const normalizeEmail = (v) => String(v ?? "").trim().toLowerCase();

/** Digits only, no leading zeros, country code included (10-digit numbers are Indian). */
export function normalizePhone(v, defaultCode = "91") {
  let d = String(v ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (d.length === 10) d = defaultCode + d;
  return d;
}

/** Lowercase, no punctuation/spaces; unicode letters are kept (UTF-8). */
export const normalizeName = (v) => String(v ?? "").trim().toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export const normalizeCountry = (v) => String(v ?? "").trim().toLowerCase().slice(0, 2);

export function splitName(full) {
  const parts = String(full ?? "").trim().split(/\s+/).filter(Boolean);
  return { first: parts[0] || "", last: parts.length > 1 ? parts[parts.length - 1] : "" };
}

async function hashField(value, normalize) {
  if (!value) return undefined;
  if (isHashed(value)) return value.toLowerCase(); // already hashed
  const n = normalize(value);
  return n ? sha256(n) : undefined;
}

/**
 * Raw form values -> hashed user_data fields (em, ph, fn, ln, country).
 * Missing values are omitted. Country defaults to India ("in").
 */
export async function hashUserData({ email, phone, name, firstName, lastName, country = "in" } = {}) {
  const split = splitName(name);
  const out = {
    em: await hashField(email, normalizeEmail),
    ph: await hashField(phone, (v) => normalizePhone(v)),
    fn: await hashField(firstName || split.first, normalizeName),
    ln: await hashField(lastName || split.last, normalizeName),
    country: await hashField(country, normalizeCountry),
  };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v));
}
