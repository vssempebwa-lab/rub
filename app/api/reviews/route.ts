import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/gallery-access';

/**
 * Public review submissions. Reviews are saved as `pending` and only appear on the website
 * after an admin approves them. Writing goes through the server (service role) so the
 * database never has to accept anonymous inserts directly.
 */

const LIMIT = { name: 80, title: 80, service: 120, content: 1500, minContent: 15 };
const MAX_PER_HOUR = 3;
const recent = new Map<string, number[]>();

function clientIp(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
}

function clean(value: unknown, max: number) {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '';
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });

  // Hidden field real visitors never fill in; bots usually do. Pretend success.
  if (typeof body.website === 'string' && body.website.trim()) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, LIMIT.name);
  const title = clean(body.title, LIMIT.title);
  const service = clean(body.service, LIMIT.service);
  const content = typeof body.content === 'string' ? body.content.trim().slice(0, LIMIT.content) : '';
  const rating = Number(body.rating);

  if (!name) return NextResponse.json({ error: 'Please add your name.' }, { status: 400 });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: 'Please choose a rating from 1 to 5 stars.' }, { status: 400 });
  }
  if (content.length < LIMIT.minContent) {
    return NextResponse.json({ error: `Please write at least ${LIMIT.minContent} characters.` }, { status: 400 });
  }

  const ip = clientIp(request);
  const hourAgo = Date.now() - 60 * 60 * 1000;
  const times = (recent.get(ip) ?? []).filter((time) => time > hourAgo);
  if (times.length >= MAX_PER_HOUR) {
    return NextResponse.json({ error: 'Thank you! You have already sent a few reviews — please try again later.' }, { status: 429 });
  }

  const supabase = getServerSupabase(true);

  // Only accept service names that exist, so the field can't be used for arbitrary text.
  let serviceName: string | null = null;
  if (service) {
    const { data } = await supabase.from('services').select('name').eq('name', service).maybeSingle();
    serviceName = data?.name ?? null;
  }

  const { error } = await supabase.from('testimonials').insert({
    client_name: name,
    client_title: title || null,
    content,
    rating,
    service_name: serviceName,
    status: 'pending',
    is_featured: false,
  });

  if (error) return NextResponse.json({ error: 'Could not save your review. Please try again.' }, { status: 500 });

  recent.set(ip, [...times, Date.now()]);
  return NextResponse.json({ ok: true });
}
