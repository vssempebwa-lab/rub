import { NextResponse } from 'next/server';
import { getCookieOptions } from '@/lib/gallery-access';
import {
  GALLERY_UNLOCK_HOURS,
  findGallery,
  passwordsMatch,
  unlockCookieName,
  unlockCookieValue,
} from '@/lib/gallery-unlock';

// Slow down password guessing: 8 wrong tries per visitor and gallery, then a 15-minute pause.
const attempts = new Map<string, { failures: number; lockedUntil: number }>();
const MAX_FAILURES = 8;
const LOCKOUT_MS = 15 * 60 * 1000;

function clientKey(request: Request, galleryId: string) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  return `${ip}:${galleryId}`;
}

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  const body = await request.json().catch(() => null);
  const password = typeof body?.password === 'string' ? body.password : '';

  const gallery = await findGallery(decodeURIComponent(params.slug));
  if (!gallery) return NextResponse.json({ error: 'Gallery not found.' }, { status: 404 });
  if (!gallery.password) return NextResponse.json({ ok: true });

  const key = clientKey(request, gallery.id);
  const record = attempts.get(key);
  if (record && record.lockedUntil > Date.now()) {
    return NextResponse.json(
      { error: 'Too many attempts. Please wait 15 minutes and try again.' },
      { status: 429 },
    );
  }

  if (!password || !passwordsMatch(password, gallery.password)) {
    const failures = (record?.failures ?? 0) + 1;
    attempts.set(key, { failures, lockedUntil: failures >= MAX_FAILURES ? Date.now() + LOCKOUT_MS : 0 });
    return NextResponse.json({ error: 'Incorrect password.' }, { status: 401 });
  }

  attempts.delete(key);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    unlockCookieName(gallery.id),
    unlockCookieValue(gallery.id, gallery.password),
    getCookieOptions(GALLERY_UNLOCK_HOURS * 60 * 60),
  );
  return response;
}
