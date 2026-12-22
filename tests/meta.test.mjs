import test from "node:test";
import assert from "node:assert/strict";
import { sha256, normalizeEmail, normalizePhone, normalizeName, hashUserData, isHashed } from "../src/lib/metaShared.js";
import { buildEvent, sendToMeta, clientIp, readCookie } from "../src/lib/metaCapi.js";

// Expected values come from Meta's "Customer Information Parameters" docs.
test("email normalisation + hash matches Meta example", async () => {
  assert.equal(normalizeEmail("  John_Smith@gmail.com "), "john_smith@gmail.com");
  assert.equal(await sha256(normalizeEmail("John_Smith@gmail.com")), "62a14e44f765419d10fea99367361a727c12365e2520f32218d505ed9aa0f62f");
});
test("phone: symbols removed, country code added, hash matches Meta example", async () => {
  assert.equal(normalizePhone("(650)555-1212", "1"), "16505551212");
  assert.equal(await sha256("16505551212"), "e323ec626319ca94ee8bff2e4c87cf613be6ea19919ed1364124e16807ab3176");
  assert.equal(normalizePhone("8178939033"), "918178939033");
  assert.equal(normalizePhone("+91 81789-39033"), "918178939033");
  assert.equal(normalizePhone("08178939033"), "918178939033");
});
test("names: lowercase, no punctuation, UTF-8 kept", async () => {
  assert.equal(await sha256(normalizeName("Mary")), "6915771be1c5aa0c886870b6951b03d7eafc121fea0e80a5ea83beb7c449f4ec");
  assert.equal(await sha256(normalizeName("정")), "8fa8cd9c440be61d0151429310034083132b35975c4bea67fdd74158eb51db14");
  assert.equal(await sha256(normalizeName("Valéry")), "08e1996b5dd49e62a4b4c010d44e4345592a863bb9f8e3976219bac29417149c");
});
test("full user data has em/ph/fn/ln/country, all hashed", async () => {
  const u = await hashUserData({ name: "Rahul Kumar Sharma", email: "Rahul@X.com", phone: "8178939033" });
  assert.deepEqual(Object.keys(u).sort(), ["country", "em", "fn", "ln", "ph"]);
  assert.equal(u.fn, await sha256("rahul"));
  assert.equal(u.ln, await sha256("sharma"));
  assert.equal(u.country, await sha256("in"));
  assert.ok(Object.values(u).every(isHashed));
});
test("single-word name gives fn only; pre-hashed values are not re-hashed", async () => {
  const h = await sha256("a@b.com");
  const u = await hashUserData({ name: "Rahul", email: h });
  assert.equal(u.ln, undefined);
  assert.equal(u.em, h);
});
test("server event has every recommended parameter and rejects unhashed PII", async () => {
  const user = await hashUserData({ name: "Rahul Sharma", email: "r@x.com", phone: "8178939033" });
  const event = await buildEvent({
    body: { event_name: "Lead", event_id: "e1", event_source_url: "https://www.suhtech.top/", external_id: "vid-1", user: { ...user, em: "raw@leak.com" } },
    ip: "168.212.226.204",
    userAgent: "Mozilla/5.0",
    cookies: "a=b; _fbp=fb.1.1596403881668.1116446470; _fbc=fb.1.1554763741205.AbCd; suh_eid=vid-1",
  });
  const d = event.user_data;
  assert.equal(event.action_source, "website");
  assert.equal(event.event_id, "e1");
  assert.equal(d.em, undefined, "raw email must be dropped");
  assert.equal(d.ph, user.ph);
  assert.equal(d.fn, user.fn);
  assert.equal(d.external_id, await sha256("vid-1"));
  assert.equal(d.client_ip_address, "168.212.226.204");
  assert.equal(d.client_user_agent, "Mozilla/5.0");
  assert.equal(d.fbp, "fb.1.1596403881668.1116446470");
  assert.equal(d.fbc, "fb.1.1554763741205.AbCd");
});
test("sendToMeta posts to the pixel's /events endpoint; no token => skipped", async () => {
  const calls = [];
  const fetchImpl = async (url, init) => { calls.push({ url, body: JSON.parse(init.body) }); return { ok: true, json: async () => ({ events_received: 1 }) }; };
  assert.deepEqual(await sendToMeta({ event_name: "Lead" }, { token: "", fetchImpl }), { skipped: true });
  const r = await sendToMeta({ event_name: "Lead" }, { token: "TKN", fetchImpl });
  assert.equal(r.events_received, 1);
  assert.match(calls[0].url, /\/2168624320755640\/events\?access_token=TKN$/);
  assert.equal(calls[0].body.data[0].event_name, "Lead");
});
test("helpers: ip + cookie parsing", () => {
  assert.equal(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" })), "1.2.3.4");
  assert.equal(readCookie("x=1; suh_eid=abc%20d", "suh_eid"), "abc d");
});
