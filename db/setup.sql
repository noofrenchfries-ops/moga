-- ที่เก็บข้อมูลของ Moga: หนึ่งแถวต่อหนึ่งรายการ เห็นและแก้ได้เฉพาะเจ้าของ
create sequence public.docs_rev;
create table public.docs (
  user_id uuid not null default auth.uid() references auth.users (id),
  list text not null check (char_length(list) between 1 and 40),
  id text not null check (char_length(id) between 1 and 120),
  doc jsonb, -- null = ลบแล้ว (เก็บไว้ให้อีกเครื่องรู้)
  rev bigint not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, list, id)
);
create index docs_user_rev on public.docs (user_id, rev);

create function public.docs_stamp() returns trigger language plpgsql set search_path = '' as $$
begin
  new.rev := nextval('public.docs_rev');
  new.updated_at := now();
  return new;
end $$;
create trigger docs_stamp before insert or update on public.docs for each row execute function public.docs_stamp();

alter table public.docs enable row level security;
revoke all on public.docs from anon, authenticated;
grant select, insert, update on public.docs to authenticated;
revoke all on sequence public.docs_rev from anon;
grant usage on sequence public.docs_rev to authenticated;
create policy "own rows: read" on public.docs for select to authenticated using (user_id = (select auth.uid()));
create policy "own rows: add" on public.docs for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own rows: change" on public.docs for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
alter publication supabase_realtime add table public.docs;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 10485760, array['image/jpeg', 'image/png', 'image/gif', 'image/webp']);
create policy "own photos: read" on storage.objects for select to authenticated using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own photos: add" on storage.objects for insert to authenticated with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own photos: remove" on storage.objects for delete to authenticated using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
