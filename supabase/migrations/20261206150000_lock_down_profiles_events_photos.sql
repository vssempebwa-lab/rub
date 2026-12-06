-- Lock down writes that were open to anyone holding the public (anon) key.
--
-- Before: anon could update/delete any profile (including setting role = 'admin'), and
-- create/update/delete any event, photo row, and photo / banner file in storage.
-- After:  profiles are edited only by their owner (role changes need an admin), and
--         galleries, photos and their files are changed only by studio staff
--         (admin or photographer). Public reads are unchanged.

-- Staff = admin or photographer. SECURITY DEFINER so policies can call it without
-- recursing into profiles' own row-level security.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select exists (
    select 1 from public.profiles
    where profiles.id = auth.uid()
      and profiles.role in ('admin', 'photographer')
  );
$$;

-- ---------------------------------------------------------------------------
-- Profiles
-- ---------------------------------------------------------------------------
drop policy if exists profiles_insert_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;
drop policy if exists profiles_delete_own on public.profiles;

-- Self-service rows can only ever be clients; staff accounts are created by an admin.
create policy profiles_insert_self on public.profiles
  for insert to authenticated
  with check (id = auth.uid() and role = 'client');

create policy profiles_insert_admin on public.profiles
  for insert to authenticated
  with check (public.is_admin());

create policy profiles_update_self on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy profiles_update_admin on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy profiles_delete_admin on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- Owners may edit their name, phone, bio and photo, but never their own role.
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  -- auth.uid() is null for the service role and SQL run by the project owner.
  if new.role is distinct from old.role and auth.uid() is not null and not public.is_admin() then
    raise exception 'Only an admin can change account roles.' using errcode = '42501';
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_escalation on public.profiles;
create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_profile_role_escalation();

-- Create the profile when someone signs up, so it exists even before they confirm their
-- email (the browser has no session yet at that point). New accounts are always clients.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, nullif(new.raw_user_meta_data ->> 'full_name', ''), 'client')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Events (galleries)
-- ---------------------------------------------------------------------------
drop policy if exists events_insert_any on public.events;
drop policy if exists events_update_any on public.events;
drop policy if exists events_delete_any on public.events;

create policy events_insert_staff on public.events
  for insert to authenticated with check (public.is_staff());
create policy events_update_staff on public.events
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy events_delete_staff on public.events
  for delete to authenticated using (public.is_staff());

-- ---------------------------------------------------------------------------
-- Photos
-- ---------------------------------------------------------------------------
drop policy if exists "Anyone can upload photos" on public.photos;
drop policy if exists "Anyone can update photos" on public.photos;
drop policy if exists "Anyone can delete photos" on public.photos;
drop policy if exists photos_insert_any on public.photos;
drop policy if exists photos_update_any on public.photos;
drop policy if exists photos_delete_any on public.photos;

create policy photos_insert_staff on public.photos
  for insert to authenticated with check (public.is_staff());
create policy photos_update_staff on public.photos
  for update to authenticated using (public.is_staff()) with check (public.is_staff());
create policy photos_delete_staff on public.photos
  for delete to authenticated using (public.is_staff());

-- ---------------------------------------------------------------------------
-- Storage: photo files and gallery banners
-- ---------------------------------------------------------------------------
drop policy if exists photos_storage_unsigned_insert on storage.objects;
drop policy if exists photos_storage_unsigned_update on storage.objects;
drop policy if exists photos_storage_unsigned_delete on storage.objects;
drop policy if exists "Authenticated upload to event-media" on storage.objects;
drop policy if exists "Authenticated update event-media" on storage.objects;
drop policy if exists "Authenticated delete event-media" on storage.objects;

create policy photos_storage_staff_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'photos' and public.is_staff()
    and exists (select 1 from public.events e where e.id::text = (storage.foldername(name))[1])
  );
create policy photos_storage_staff_update on storage.objects
  for update to authenticated
  using (bucket_id = 'photos' and public.is_staff())
  with check (bucket_id = 'photos' and public.is_staff());
create policy photos_storage_staff_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'photos' and public.is_staff());

create policy event_media_staff_insert on storage.objects
  for insert to authenticated with check (bucket_id = 'event-media' and public.is_staff());
create policy event_media_staff_update on storage.objects
  for update to authenticated
  using (bucket_id = 'event-media' and public.is_staff())
  with check (bucket_id = 'event-media' and public.is_staff());
create policy event_media_staff_delete on storage.objects
  for delete to authenticated using (bucket_id = 'event-media' and public.is_staff());
