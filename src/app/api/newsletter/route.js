import { SUH_API_URL } from '@/lib/suhApi';
import connectDB from '@/lib/mongodb';
import { verifyToken } from '@/middleware/auth';
import Newsletter from '@/models/Newsletter';
import { NextResponse } from 'next/server';
import { corsHeaders, handleCORS } from '@/lib/cors';

export async function OPTIONS(request) {
  return new Response(null, {
    status: 200,
    headers: corsHeaders(),
  });
}

/** Subscribes through the SUH Tech API (admin panel → Newsletter subscribers). */
export async function POST(request) {
  try {
    const corsResponse = handleCORS(request);
    if (corsResponse) return corsResponse;

    const { email } = await request.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400, headers: corsHeaders() }
      );
    }

    const res = await fetch(`${SUH_API_URL}/public/newsletter/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: String(email).trim() }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok || data?.success === false) {
      const details = data?.errors?.map((e) => e.message).join(', ');
      return NextResponse.json(
        { error: details || data?.message || 'Subscription failed. Please try again later.' },
        { status: res.status >= 400 && res.status < 500 ? 400 : 502, headers: corsHeaders() }
      );
    }

    return NextResponse.json({
      success: true,
      message: data?.message || 'Successfully subscribed to newsletter',
    }, {
      headers: corsHeaders(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: 'Subscription failed. Please try again later.' },
      { status: 500, headers: corsHeaders() }
    );
  }
}

export async function GET(request) {
  try {
    const corsResponse = handleCORS(request);
    if (corsResponse) return corsResponse;

    await connectDB();
    await verifyToken(request); // Require auth

    const subscribers = await Newsletter.find({ isActive: true }).sort({ subscribedAt: -1 });

    return NextResponse.json({
      success: true,
      subscribers,
      count: subscribers.length,
    }, {
      headers: corsHeaders(),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 401, headers: corsHeaders() }
    );
  }
}

