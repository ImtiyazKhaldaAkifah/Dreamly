-- DREAMLY: run this file in Supabase > SQL Editor > New query > Run.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  role text not null default 'mahasiswa' check (role in ('mahasiswa','admin')),
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists email text;
alter table public.profiles add column if not exists verified boolean not null default false;
update public.profiles set role = 'mahasiswa' where role is null;
alter table public.profiles alter column role set default 'mahasiswa';
alter table public.profiles alter column role set not null;

create table if not exists public.sleep_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  log_date date not null,
  sleep_time time not null,
  wake_time time not null,
  duration_min int not null check (duration_min > 0 and duration_min <= 1440),
  score int not null check (score between 0 and 100),
  mood text,
  tags text[] not null default '{}',
  note text,
  cause_tag text,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.sleep_logs add column if not exists log_date date;
alter table public.sleep_logs add column if not exists duration_min int;
alter table public.sleep_logs add column if not exists score int;
alter table public.sleep_logs add column if not exists tags text[] not null default '{}';
alter table public.sleep_logs add column if not exists note text;
alter table public.sleep_logs add column if not exists cause_tag text;
alter table public.sleep_logs add column if not exists notes text;
alter table public.sleep_logs alter column user_id set default auth.uid();
alter table public.sleep_logs alter column cause_tag drop not null;
alter table public.sleep_logs alter column notes drop not null;

update public.sleep_logs
set log_date = coalesce(log_date, created_at::date, current_date),
    duration_min = coalesce(
      duration_min,
      case
        when sleep_time::time = wake_time::time then 1440
        else ((extract(epoch from (wake_time::time - sleep_time::time))::int / 60 + 1440) % 1440)
      end
    ),
    tags = case
      when coalesce(cardinality(tags), 0) > 0 then tags
      when nullif(cause_tag, '') is not null then array[cause_tag]
      else '{}'::text[]
    end,
    note = coalesce(note, notes);

update public.sleep_logs
set score = case
  when duration_min between 420 and 540 then 100
  when (duration_min >= 360 and duration_min < 420)
    or (duration_min > 540 and duration_min <= 600) then 80
  when duration_min >= 300 and duration_min < 360 then 60
  when duration_min >= 240 and duration_min < 300 then 40
  else 20
end
where score is null;

alter table public.sleep_logs alter column log_date set not null;
alter table public.sleep_logs alter column duration_min set not null;
alter table public.sleep_logs alter column score set not null;
alter table public.sleep_logs alter column tags set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'sleep_logs_duration_min_check'
      and conrelid = 'public.sleep_logs'::regclass
  ) then
    alter table public.sleep_logs
      add constraint sleep_logs_duration_min_check check (duration_min > 0 and duration_min <= 1440);
  end if;
  if not exists (
    select 1 from pg_constraint
    where conname = 'sleep_logs_score_check'
      and conrelid = 'public.sleep_logs'::regclass
  ) then
    alter table public.sleep_logs
      add constraint sleep_logs_score_check check (score between 0 and 100);
  end if;
end $$;

create table if not exists public.tips (
  id uuid primary key default gen_random_uuid(),
  tag text not null,
  title text not null,
  body text not null,
  source text,
  source_url text,
  created_at timestamptz not null default now()
);
alter table public.tips add column if not exists source_url text;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do update
    set email = coalesce(profiles.email, excluded.email),
        full_name = coalesce(nullif(profiles.full_name, ''), excluded.full_name);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.profiles (id, email, full_name)
select u.id, u.email,
       coalesce(u.raw_user_meta_data->>'full_name', split_part(u.email, '@', 1))
from auth.users u
on conflict (id) do update
  set email = coalesce(profiles.email, excluded.email),
      full_name = coalesce(nullif(profiles.full_name, ''), excluded.full_name);

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

alter table public.profiles enable row level security;
alter table public.sleep_logs enable row level security;
alter table public.tips enable row level security;

drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists profiles_select on public.profiles;
drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.is_admin());
create policy profiles_admin_update on public.profiles for update
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Users can insert own sleep logs" on public.sleep_logs;
drop policy if exists "Users can view own sleep logs" on public.sleep_logs;
drop policy if exists logs_select on public.sleep_logs;
drop policy if exists logs_insert on public.sleep_logs;
drop policy if exists logs_update on public.sleep_logs;
drop policy if exists logs_delete on public.sleep_logs;
create policy logs_select on public.sleep_logs for select using (user_id = auth.uid());
create policy logs_insert on public.sleep_logs for insert with check (user_id = auth.uid());
create policy logs_update on public.sleep_logs for update using (user_id = auth.uid());
create policy logs_delete on public.sleep_logs for delete using (user_id = auth.uid());

drop policy if exists tips_select on public.tips;
drop policy if exists tips_admin_write on public.tips;
create policy tips_select on public.tips for select using (auth.role() = 'authenticated');
create policy tips_admin_write on public.tips for all
  using (public.is_admin()) with check (public.is_admin());

drop function if exists public.campus_summary();
create function public.campus_summary()
returns table(users bigint, logs bigint, avg_score numeric, avg_hours numeric)
language sql security definer set search_path = public as $$
  select (select count(*) from public.profiles where role = 'mahasiswa'),
         count(*), round(avg(score), 1), round(avg(duration_min) / 60.0, 1)
  from public.sleep_logs where public.is_admin();
$$;

drop function if exists public.campus_tag_stats();
create function public.campus_tag_stats()
returns table(tag text, total bigint)
language sql security definer set search_path = public as $$
  select t as tag, count(*) as total
  from public.sleep_logs, unnest(tags) as t
  where public.is_admin()
  group by t
  order by total desc;
$$;

insert into public.tips (tag, title, body, source, source_url)
select seed.tag, seed.title, seed.body, seed.source, seed.source_url
from (values
  ('Tugas/Laprak', 'Atur batas berhenti belajar', 'Tentukan jam berhenti belajar, lalu sisakan waktu sebelum tidur untuk kegiatan tenang. Catat langkah berikutnya agar tugas dapat dilanjutkan besok.', 'NHLBI — Healthy Sleep Habits', 'https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits'),
  ('Game', 'Beri jeda dari layar setelah bermain', 'Tentukan waktu berhenti bermain dan matikan perangkat setidaknya 30 menit sebelum tidur. Isi jeda dengan kegiatan tenang.', 'CDC — About Sleep', 'https://www.cdc.gov/sleep/about/index.html'),
  ('Sosial Media', 'Jadwalkan waktu berhenti scroll', 'Pasang pengingat, lalu matikan perangkat setidaknya 30 menit sebelum waktu tidur. Aktifkan mode senyap agar notifikasi tidak mengajakmu membuka layar lagi.', 'CDC — About Sleep', 'https://www.cdc.gov/sleep/about/index.html'),
  ('Overthinking', 'Sediakan waktu tenang sebelum tidur', 'Sisihkan waktu sebelum tidur untuk aktivitas tenang. Coba teknik relaksasi yang terasa nyaman dan tidak memaksa diri untuk langsung terlelap.', 'NHLBI — Healthy Sleep Habits', 'https://www.nhlbi.nih.gov/health/sleep-deprivation/healthy-sleep-habits'),
  ('Lainnya', 'Jaga jadwal dan durasi tidur', 'Usahakan tidur dan bangun pada waktu yang sama setiap hari. Untuk orang dewasa usia 18–60 tahun, CDC merekomendasikan tidur setidaknya 7 jam per malam; kebutuhan dapat berbeda menurut usia.', 'CDC — About Sleep', 'https://www.cdc.gov/sleep/about/index.html')
) as seed(tag, title, body, source, source_url)
where not exists (
  select 1 from public.tips existing where existing.tag = seed.tag and existing.title = seed.title
);
