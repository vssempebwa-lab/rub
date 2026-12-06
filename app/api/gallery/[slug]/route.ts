import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getServerSupabase, isGalleryLinkExpired } from '@/lib/gallery-access';
import { findGallery, hasGalleryAccess, toPublicGallery, unlockCookieName } from '@/lib/gallery-unlock';

export const dynamic = 'force-dynamic';

/**
 * Gallery details for /gallery/[slug]. Photos are only included once the visitor may see
 * them (no password, or a valid unlock cookie); the password itself is never returned.
 */
export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  const gallery = await findGallery(decodeURIComponent(params.slug));
  if (!gallery) return NextResponse.json({ error: 'Gallery not found.' }, { status: 404 });

  if (isGalleryLinkExpired(gallery.expiration_date)) {
    return NextResponse.json({ expired: true }, { status: 410 });
  }

  const event = toPublicGallery(gallery);
  const cookie = cookies().get(unlockCookieName(gallery.id))?.value;

  if (!hasGalleryAccess(gallery, cookie)) {
    return NextResponse.json({ event, unlocked: false, photos: [] }, { headers: { 'cache-control': 'no-store' } });
  }

  const { data: photos, error } = await getServerSupabase(true)
    .from('photos')
    .select('id,url,thumbnail_url,watermarked_url,filename')
    .eq('event_id', gallery.id)
    .order('created_at');

  if (error) return NextResponse.json({ error: 'Could not load photos.' }, { status: 500 });

  return NextResponse.json({ event, unlocked: true, photos: photos ?? [] }, { headers: { 'cache-control': 'no-store' } });
}
