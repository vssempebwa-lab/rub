import crypto from 'crypto';
import { getServerSupabase, hashSecret, isGalleryLinkExpired } from '@/lib/gallery-access';

/**
 * Server-side access for /gallery/[slug] links. Gallery passwords never leave the server:
 * the visitor posts a password, and on success gets an httpOnly cookie proving they unlocked
 * that gallery. The cookie value is tied to the current password, so changing the password
 * locks everyone out again.
 */

export const GALLERY_UNLOCK_HOURS = 24 * 7;

/** Columns safe to send to any visitor (no password, tokens or access codes). */
export const PUBLIC_GALLERY_FIELDS =
  'id,name,description,cover_image_url,mobile_cover_image_url,event_date,location,expiration_date,allow_favorites,allow_downloads,allow_comments,status,is_public';

export type GalleryRow = {
  id: string;
  name: string;
  description: string | null;
  cover_image_url: string | null;
  mobile_cover_image_url: string | null;
  event_date: string | null;
  location: string | null;
  expiration_date: string | null;
  allow_favorites: boolean;
  allow_downloads: boolean;
  allow_comments: boolean;
  status: string;
  is_public: boolean;
  password: string | null;
  invite_only: boolean | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function unlockCookieName(eventId: string) {
  return `rub_gallery_unlock_${eventId.replace(/-/g, '')}`;
}

export function unlockCookieValue(eventId: string, password: string) {
  return hashSecret(`gallery-unlock:${eventId}:${password}`);
}

export function passwordsMatch(given: string, expected: string) {
  const a = Buffer.from(hashSecret(`compare:${given}`));
  const b = Buffer.from(hashSecret(`compare:${expected}`));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Looks a gallery up by its id or its friendly link name. Uses the service role. */
export async function findGallery(identifier: string): Promise<GalleryRow | null> {
  const value = identifier.trim();
  if (!value) return null;
  const query = getServerSupabase(true)
    .from('events')
    .select(`${PUBLIC_GALLERY_FIELDS},password,invite_only`);
  const { data } = UUID.test(value)
    ? await query.eq('id', value).maybeSingle()
    : await query.eq('gallery_url', value).maybeSingle();
  return (data as GalleryRow | null) ?? null;
}

/** True when this request may see the gallery's photos. */
export function hasGalleryAccess(gallery: GalleryRow, cookieValue: string | undefined) {
  if (isGalleryLinkExpired(gallery.expiration_date)) return false;
  if (!gallery.password) return true;
  return Boolean(cookieValue) && cookieValue === unlockCookieValue(gallery.id, gallery.password);
}

export function toPublicGallery(gallery: GalleryRow) {
  // Strip the secret fields before anything is returned to the browser.
  const { password, invite_only: _inviteOnly, ...rest } = gallery;
  return { ...rest, requiresPassword: Boolean(password) };
}
