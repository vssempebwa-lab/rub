-- Client reviews: visitors submit reviews (through /api/reviews, server-side) which wait for
-- admin approval before appearing on the website. Reuses the testimonials table.
--   status        pending  -> new submission, visible only to admins
--                 approved -> shown on the Reviews page (and on the homepage when is_featured)
--                 hidden   -> kept for the record but not shown
--   service_name  which service the review is about (matches services.name)

alter table public.testimonials
  add column if not exists status text not null default 'approved',
  add column if not exists service_name text;

alter table public.testimonials drop constraint if exists testimonials_status_check;
alter table public.testimonials
  add constraint testimonials_status_check check (status in ('pending', 'approved', 'hidden'));

alter table public.testimonials drop constraint if exists testimonials_rating_check;
alter table public.testimonials
  add constraint testimonials_rating_check check (rating between 1 and 5);

create index if not exists testimonials_status_created_idx on public.testimonials (status, created_at desc);

-- The public sees approved reviews only; admins see everything. Separate policies because
-- anonymous visitors may not execute is_admin().
drop policy if exists testimonials_select_public on public.testimonials;
drop policy if exists testimonials_select_approved on public.testimonials;
create policy testimonials_select_approved on public.testimonials
  for select to anon
  using (status = 'approved');
create policy testimonials_select_signed_in on public.testimonials
  for select to authenticated
  using (status = 'approved' or public.is_admin());
