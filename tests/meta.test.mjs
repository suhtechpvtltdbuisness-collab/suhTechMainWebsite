import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { createEventId, matchingData, META_PIXEL_ID, pixelBaseCode, trackLead, trackMeta } from "../src/lib/metaPixel.js";
import { buildLeadMeta, leadEventId } from "../src/lib/metaCapi.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

function withFbq(fbq, run) {
  globalThis.window = { fbq };
  try {
    return run();
  } finally {
    delete globalThis.window;
  }
}

function runBaseCode(crypto) {
  const script = { parentNode: { insertBefore() {} } };
  const context = { document: { createElement: () => ({}), getElementsByTagName: () => [script] }, crypto, Uint8Array, Array };
  context.window = context;
  vm.runInNewContext(pixelBaseCode(), context);
  return context.fbq;
}

const request = (headers, cookies = {}) => ({
  url: "https://www.suhtech.top/api/contact",
  headers: new Headers({ host: "www.suhtech.top", ...headers }),
  cookies: { get: (name) => (name in cookies ? { value: cookies[name] } : undefined) },
});

test("event IDs are unique v4 UUIDs", () => {
  const ids = Array.from({ length: 500 }, createEventId);
  assert.equal(new Set(ids).size, 500);
  assert.ok(ids.every((id) => UUID.test(id)));
});

test("base code tracks one PageView with a new ID on each load", () => {
  const ids = [1, 2].map(() => {
    const fbq = runBaseCode(globalThis.crypto);
    assert.equal(fbq.disablePushState, true);
    assert.equal(fbq.allowDuplicatePageViews, true);
    const calls = Array.from(fbq.queue, (args) => Array.from(args));
    assert.deepEqual(calls.slice(0, 2), [["set", "autoConfig", false, META_PIXEL_ID], ["init", META_PIXEL_ID]]);
    const views = calls.filter((c) => c[1] === "PageView");
    assert.equal(views.length, 1);
    return views[0][3].eventID;
  });
  assert.match(ids[0], UUID);
  assert.notEqual(ids[0], ids[1]);
});

test("base code works in browsers without crypto.randomUUID", () => {
  const fbq = runBaseCode({ getRandomValues: (a) => globalThis.crypto.getRandomValues(a) });
  assert.match(fbq.queue[2][3].eventID, UUID);
});

test("trackMeta passes the ID to the Pixel; separate events get separate IDs", () => {
  const calls = [];
  withFbq((...args) => calls.push(args), () => {
    trackMeta("Lead", { eventId: "abc" });
    trackMeta("PageView");
    trackMeta("PageView");
  });
  assert.deepEqual(calls[0], ["track", "Lead", {}, { eventID: "abc" }]);
  assert.notEqual(calls[1][3].eventID, calls[2][3].eventID);
});

test("tracking never throws when the Pixel is missing or broken", () => {
  assert.doesNotThrow(() => trackMeta("PageView"));
  withFbq(() => { throw new Error("broken"); }, () => assert.doesNotThrow(() => trackLead("id", { email: "a@b.com" })));
});

function fakePixel() {
  const pixel = { id: META_PIXEL_ID, userData: {} };
  const leads = [];
  const fbq = (command, name, data, options) => {
    // Like the real Pixel: init only sets details when there are none.
    if (command === "init" && !Object.keys(pixel.userData).length) pixel.userData = data;
    if (command === "track") leads.push({ name, id: options.eventID, customer: pixel.userData });
  };
  fbq.getState = () => ({ pixels: [pixel] });
  return { fbq, leads, pixel };
}

test("each Lead carries only its own customer's details, and later events carry none", () => {
  const { fbq, leads, pixel } = fakePixel();
  withFbq(fbq, () => {
    trackLead("id-1", { name: "Asha Rao", email: "A@b.com", phone: "9876543210" });
    trackLead("id-2", { name: "Ravi", email: "r@b.com" });
    trackLead("id-3");
  });
  assert.deepEqual(leads, [
    { name: "Lead", id: "id-1", customer: { em: "a@b.com", ph: "919876543210", fn: "asha", ln: "rao" } },
    { name: "Lead", id: "id-2", customer: { em: "r@b.com", fn: "ravi" } },
    { name: "Lead", id: "id-3", customer: {} },
  ]);
  assert.deepEqual(pixel.userData, {});
});

test("matching data is normalised and leaves out missing values", () => {
  assert.deepEqual(matchingData({ name: " Valéry K. D'Souza ", email: " X@Y.com ", phone: "098765 43210" }),
    { em: "x@y.com", ph: "919876543210", fn: "valéry", ln: "dsouza" });
  assert.deepEqual(matchingData({ name: "Asha", email: "", phone: null }), { fn: "asha" });
  assert.deepEqual(matchingData(), {});
});

test("server keeps the browser's Lead ID and replaces an invalid one", () => {
  const id = createEventId();
  assert.equal(leadEventId(id), id);
  for (const bad of [undefined, "", "x", 5, {}, `${id}x`]) assert.match(leadEventId(bad), UUID);
});

test("server Lead details carry unmodified fbp, fbc, IP and user agent", () => {
  const headers = { "x-forwarded-for": "1.2.3.4, 5.6.7.8", "user-agent": "UA", referer: "https://www.suhtech.top/contact?email=a@b.com" };
  assert.deepEqual(buildLeadMeta(request(headers, { _fbp: "fb.1.1.2", _fbc: "fb.1.1.AbC" }), "id-1"), {
    eventId: "id-1", sourceUrl: "https://www.suhtech.top/contact", clientIp: "1.2.3.4", userAgent: "UA", fbp: "fb.1.1.2", fbc: "fb.1.1.AbC",
  });
});

test("missing fbp and fbc cookies are left out of the request", () => {
  const sent = JSON.parse(JSON.stringify(buildLeadMeta(request({ "user-agent": "UA" }), "id-1")));
  assert.ok(!("fbp" in sent) && !("fbc" in sent));
});
