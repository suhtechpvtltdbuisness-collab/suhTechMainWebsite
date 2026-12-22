import { NextResponse } from "next/server";
import { ALLOWED_EVENTS, buildEvent, clientIp, sendToMeta } from "@/lib/metaCapi";

export async function POST(request) {
  try {
    // Same-origin only: this relays to Meta with our access token.
    const origin = request.headers.get("origin");
    if (origin && new URL(origin).host !== request.headers.get("host")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await request.json();
    if (!ALLOWED_EVENTS.includes(body?.event_name) || typeof body?.event_id !== "string" || body.event_id.length > 100) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }
    if (typeof body.event_source_url !== "string" || !/^https?:\/\//.test(body.event_source_url)) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }
    const event = await buildEvent({
      body,
      ip: clientIp(request.headers),
      userAgent: request.headers.get("user-agent") || undefined,
      cookies: request.headers.get("cookie"),
    });
    const result = await sendToMeta(event);
    return NextResponse.json({ ok: true, skipped: !!result.skipped });
  } catch (error) {
    // Tracking must never break the site.
    return NextResponse.json({ ok: false, error: error.message }, { status: 200 });
  }
}
