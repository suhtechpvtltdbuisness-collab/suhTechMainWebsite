import { SUH_API_URL } from "@/lib/suhApi";
import { NextResponse } from "next/server";
import { corsHeaders, handleCORS } from "@/lib/cors";
import { getContactConfig } from "@/lib/contactConfig";
import { sendContactEmail } from "@/lib/contactMail";
import { listContactMessages, saveContactMessage } from "@/lib/contactStore";
import { buildLeadMeta, leadEventId } from "@/lib/metaCapi";
import { verifyToken } from "@/middleware/auth";

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders(),
  });
}

/** Per attempt, so a hanging service still leaves time for the fallbacks (30 s limit). */
const TIMEOUT_MS = 7000;

const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** Saves the enquiry in the SUH Tech API, where it shows in the admin's Leads. */
async function submitToSuhApi(payload) {
  const response = await fetch(`${SUH_API_URL}/public/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, subject: "Website contact form" }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const data = await response.json().catch(() => null);
  // Only a JSON answer counts: an HTML page with status 200 has not saved anything.
  if (!response.ok || !isObject(data) || data.success === false) {
    const details = data?.errors?.map((e) => e.message).join(", ");
    const error = new Error(details || data?.message || `SUH API HTTP ${response.status}`);
    error.validation = response.status === 422 || response.status === 400;
    throw error;
  }
  return data?.data || payload;
}

async function submitViaBackend(backendApiUrl, payload) {
  const response = await fetch(`${backendApiUrl}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok || !isObject(data) || data.success !== true) {
    throw new Error(data?.message || data?.error || `Backend HTTP ${response.status}`);
  }

  return data?.data || data || payload;
}

/** Success response for a stored/delivered enquiry. The browser Pixel sends its Lead with eventId. */
function leadSuccess(eventId, data) {
  return NextResponse.json(
    { success: true, message: "Contact form submitted successfully", ...data, eventId },
    { headers: corsHeaders() },
  );
}

export async function POST(request) {
  try {
    const corsResponse = handleCORS(request);
    if (corsResponse) return corsResponse;

    const body = await request.json();
    const name = String(body?.name ?? "").trim();
    const email = String(body?.email ?? "").trim();
    const phone = String(body?.phone ?? "").trim();
    const message = String(body?.message ?? "").trim();

    if (!name || !email || !phone || !message) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400, headers: corsHeaders() },
      );
    }

    if (!/^\d{10}$/.test(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit phone number" },
        { status: 400, headers: corsHeaders() },
      );
    }

    const payload = { name, email, phone, message };
    const { backendApiUrl, databaseUrl, smtpUser, smtpPass } = getContactConfig();
    const errors = [];
    const eventId = leadEventId(body?.eventId);
    let contact = null;
    let emailed = false;

    // Preferred path: the SUH Tech API (admin panel → Leads).
    try {
      contact = await submitToSuhApi({ ...payload, meta: buildLeadMeta(request, eventId) }).catch((error) => {
        // A rejected request saved nothing. Try once without the tracking details, so
        // they can never be the reason an enquiry is refused.
        if (error.validation) return submitToSuhApi(payload);
        throw error;
      });
      return leadSuccess(eventId, { contact });
    } catch (error) {
      if (error.validation) {
        return NextResponse.json({ error: error.message }, { status: 400, headers: corsHeaders() });
      }
      errors.push(`suh-api: ${error.message}`);
      console.error(`[contact] SUH API failed, using fallbacks: ${error.message}`);
    }

    // Fallback: the older contact backend.
    try {
      contact = await submitViaBackend(backendApiUrl, payload);
      emailed = true;
      return leadSuccess(eventId, { contact, emailed });
    } catch (error) {
      errors.push(`backend: ${error.message}`);
    }

    // Local/dev fallback only when website env vars are present (no hardcoded secrets).
    if (databaseUrl) {
      try {
        contact = await saveContactMessage(payload);
      } catch (error) {
        errors.push(`database: ${error.code || error.name}`);
      }
    } else {
      errors.push("database: DATABASE_URL is not configured on the website project");
    }

    if (smtpUser && smtpPass) {
      try {
        await sendContactEmail(payload);
        emailed = true;
      } catch (error) {
        errors.push(`email: ${error.code || error.name}`);
      }
    } else {
      errors.push("email: SMTP is not configured on the website project");
    }

    if (!contact && !emailed) {
      // Server log only: these details describe our infrastructure.
      console.error(`[contact] enquiry NOT delivered: ${errors.join("; ")}`);
      return NextResponse.json(
        {
          error:
            "Could not submit your message right now. Please email reply@suhtech.in.",
        },
        { status: 500, headers: corsHeaders() },
      );
    }

    return leadSuccess(eventId, {
      contact: contact
        ? {
            id: contact.id,
            name: contact.name,
            email: contact.email,
            phone: contact.phone,
            message: contact.message,
            createdAt: contact.created_at || contact.createdAt,
          }
        : payload,
      emailed,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Failed to submit contact form" },
      { status: 500, headers: corsHeaders() },
    );
  }
}

export async function GET(request) {
  try {
    const corsResponse = handleCORS(request);
    if (corsResponse) return corsResponse;

    await verifyToken(request);

    const contacts = await listContactMessages();
    return NextResponse.json(
      { success: true, contacts },
      { headers: corsHeaders() },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 401, headers: corsHeaders() },
    );
  }
}
