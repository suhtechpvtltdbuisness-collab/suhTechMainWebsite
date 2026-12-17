import { corsHeaders, handleCORS } from '@/lib/cors';
import { SUH_API_URL } from '@/lib/suhApi';
import { NextResponse } from 'next/server';

export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: corsHeaders(),
  });
}

/**
 * "Project Fit Snapshot" form (FAQ section). Saved as an enquiry in the SUH Tech
 * API, so it shows in the admin panel under Leads.
 */
export async function POST(request) {
  try {
    const corsResponse = handleCORS(request);
    if (corsResponse) return corsResponse;

    const body = await request.json();
    const name = String(body?.name ?? '').trim();
    const email = String(body?.email ?? '').trim();
    const interest = String(body?.interest ?? '').trim();
    const favorite = String(body?.favorite ?? '').trim();

    if (!name || !email || !interest || !favorite) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400, headers: corsHeaders() }
      );
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400, headers: corsHeaders() }
      );
    }

    const res = await fetch(`${SUH_API_URL}/public/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        email,
        subject: 'Project Fit Snapshot',
        service: favorite,
        message: `Company / Team: ${interest}\nPriority focus: ${favorite}`,
      }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok || data?.success === false) {
      const details = data?.errors?.map((e) => e.message).join(', ');
      return NextResponse.json(
        { error: details || data?.message || 'Could not submit right now. Please try again.' },
        { status: res.status >= 400 && res.status < 500 ? 400 : 502, headers: corsHeaders() }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Submitted successfully' },
      { status: 201, headers: corsHeaders() }
    );
  } catch {
    return NextResponse.json(
      { error: 'Could not submit right now. Please try again.' },
      { status: 500, headers: corsHeaders() }
    );
  }
}
