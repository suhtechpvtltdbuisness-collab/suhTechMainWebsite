"use client";

import { META_PIXEL_ID, hashUserData } from "./metaShared.js";

const EID_COOKIE = "suh_eid";
const USER_KEY = "suh_mu"; // hashed identifiers only, never raw PII

const getCookie = (name) => {
  const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return m ? decodeURIComponent(m[1]) : "";
};
const setCookie = (name, value) => {
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 390}; SameSite=Lax`;
};
const uuid = () => globalThis.crypto.randomUUID();

/** Stable first-party visitor id, sent to both Pixel and Conversions API. */
export function getExternalId() {
  let id = getCookie(EID_COOKIE);
  if (!id) {
    id = uuid();
    setCookie(EID_COOKIE, id);
  }
  return id;
}

/** _fbc: the cookie if present, else built from ?fbclid (and saved). */
export function getFbc() {
  const existing = getCookie("_fbc");
  if (existing) return existing;
  const fbclid = new URLSearchParams(location.search).get("fbclid");
  if (!fbclid) return "";
  const fbc = `fb.1.${Date.now()}.${fbclid}`;
  setCookie("_fbc", fbc);
  return fbc;
}

function storedUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "{}");
  } catch {
    return {};
  }
}

function pixelUserData() {
  return { external_id: getExternalId(), ...storedUser() };
}

let initialised = false;
/** Init the pixel once, with advanced matching data (external_id + any known hashed identifiers). */
export function initPixel() {
  if (initialised || typeof window.fbq !== "function") return initialised;
  window.fbq("init", META_PIXEL_ID, pixelUserData());
  initialised = true;
  return true;
}

/**
 * Fire a Pixel event and the matching Conversions API event with one shared
 * event_id so Meta deduplicates them. `rawUser` ({email, phone, name}) is hashed
 * here in the browser and remembered (hashed) for later pages.
 */
export async function trackMeta(eventName, rawUser) {
  try {
    if (typeof window === "undefined") return;
    let hashed = {};
    if (rawUser) {
      hashed = await hashUserData(rawUser);
      const merged = { ...storedUser(), ...hashed };
      delete merged.country;
      localStorage.setItem(USER_KEY, JSON.stringify(merged));
      if (typeof window.fbq === "function") window.fbq("init", META_PIXEL_ID, pixelUserData()); // update matching data
    } else {
      initPixel();
    }
    const user = { ...storedUser(), ...hashed, country: (await hashUserData({})).country };
    const eventId = uuid();
    if (typeof window.fbq === "function") window.fbq("track", eventName, {}, { eventID: eventId });
    fetch("/api/meta/event", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_name: eventName,
        event_id: eventId,
        event_source_url: location.href,
        external_id: getExternalId(),
        fbc: getFbc(),
        user,
      }),
    }).catch(() => {});
  } catch {}
}
