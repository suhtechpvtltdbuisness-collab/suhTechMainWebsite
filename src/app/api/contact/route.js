import { SUH_API_URL } from "@/lib/suhApi";
import { after, NextResponse } from "next/server";
import { corsHeaders, handleCORS } from "@/lib/cors";
import { getContactConfig } from "@/lib/contactConfig";
import { sendContactEmail } from "@/lib/contactMail";
import { listContactMessages, saveContactMessage } from "@/lib/contactStore";
import { buildLeadEvent, sendMetaEvent } from "@/lib/metaCapi";
import { verifyToken } from "@/middleware/auth";

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders(),
  });
}

/** Saves the enquiry in the SUH Tech API, where it shows in the admin's Leads. */
async function submitToSuhApi(payload) {
  const response = await fetch(`${SUH_API_URL}/public/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, subject: "Website contact form" }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.success === false) {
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
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data?.message || data?.error || `Backend HTTP ${response.status}`);
  }

  return data?.data || data || payload;
}

/**
 * Success response for a stored/delivered enquiry. Sends the Meta Lead event after
 * the response, and returns its ID so the browser Pixel can use the same one.
 */
function leadSuccess(request, data) {
  const eventId = crypto.randomUUID();
  try {
    const event = buildLeadEvent(request, eventId);
    after(() => sendMetaEvent(event));
  } catch (error) {
    console.error(`[meta-capi] Lead ${eventId} not scheduled: ${error.name}`);
  }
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
    let contact = null;
    let emailed = false;

    // Preferred path: the SUH Tech API (admin panel → Leads).
    try {
      contact = await submitToSuhApi(payload);
      return leadSuccess(request, { contact });
    } catch (error) {
      if (error.validation) {
        return NextResponse.json({ error: error.message }, { status: 400, headers: corsHeaders() });
      }
      errors.push(`suh-api: ${error.message}`);
    }

    // Fallback: the older contact backend.
    try {
      contact = await submitViaBackend(backendApiUrl, payload);
      emailed = true;
      return leadSuccess(request, { contact, emailed });
    } catch (error) {
      errors.push(`backend: ${error.message}`);
    }

    // Local/dev fallback only when website env vars are present (no hardcoded secrets).
    if (databaseUrl) {
      try {
        contact = await saveContactMessage(payload);
      } catch (error) {
        errors.push(`database: ${error.message}`);
      }
    } else {
      errors.push("database: DATABASE_URL is not configured on the website project");
    }

    if (smtpUser && smtpPass) {
      try {
        await sendContactEmail(payload);
        emailed = true;
      } catch (error) {
        errors.push(`email: ${error.message}`);
      }
    } else {
      errors.push("email: SMTP is not configured on the website project");
    }

    if (!contact && !emailed) {
      return NextResponse.json(
        {
          error:
            "Could not submit your message right now. Please email reply@suhtech.in.",
          details: errors,
        },
        { status: 500, headers: corsHeaders() },
      );
    }

    return leadSuccess(request, {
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
