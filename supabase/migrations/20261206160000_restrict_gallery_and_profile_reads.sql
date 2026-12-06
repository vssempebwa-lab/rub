-- Restrict who can READ galleries, photos and profiles with the public (anon) key.
--
-- Before: anyone could read every gallery's password, share token and access codes, every
-- photo row (including password-protected galleries), and every account's email and phone.
-- After:
--   * events  — secret columns (password, share_token, access codes, QR link) are readable only
--               by staff via staff_events() and by server routes (service role). Rows are
--               visible when public, owned by the signed-in client, or to staff.
--   * photos  — readable directly only by staff and the gallery's own client. Visitors get
--               photos through /api/gallery/[slug], which checks the gallery password server-side.
--   * profiles — readable only by their owner and staff.

-- ---------------------------------------------------------------------------
-- Events: hide secret columns
-- ---------------------------------------------------------------------------
revoke select on public.events from anon, authenticated;
grant select (
  id, name, client_id, photographer_id, category_id, event_date, location, description,
  cover_image_url, mobile_cover_image_url, gallery_url, status, expiration_date, download_limit,
  allow_favorites, allow_downloads, allow_comments, allow_uploads, allow_face_scan, allow_all_photos,
  category_password_protection, invite_only, is_public, event_type, photoshoot_category,
  created_at, updated_at
) on public.events to anon, authenticated;

-- Full rows, secrets included, for the staff events screen only.
create or replace function public.staff_events()
returns setof public.events
language sql
stable
security definer
set search_path to 'public'
as $$
  select * from public.events where public.is_staff();
$$;

revoke all on function public.staff_events() from public, anon;
grant execute on function public.staff_events() to authenticated;

-- Events: which rows
drop policy if exists events_select_public on public.events;
create policy events_select_visible on public.events
  for select to anon, authenticated
  using (is_public = true or client_id = auth.uid() or public.is_staff());

-- ---------------------------------------------------------------------------
-- Photos
-- ---------------------------------------------------------------------------
drop policy if exists photos_select_public on public.photos;
drop policy if exists "Anyone can view photos" on public.photos;
create policy photos_select_staff_or_client on public.photos
  for select to authenticated
  using (
    public.is_staff()
    or exists (select 1 from public.events e where e.id = photos.event_id and e.client_id = auth.uid())
  );

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_self_or_staff on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_staff());
