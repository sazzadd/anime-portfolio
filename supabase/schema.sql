create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default 'Project',
  summary text not null default '',
  details text[] not null default '{}',
  stack text[] not null default '{}',
  cover_url text,
  live_url text,
  github_url text,
  featured boolean not null default false,
  published boolean not null default false,
  sort_order integer not null default 99,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.page_views (
  id integer primary key check (id = 1),
  total bigint not null default 0,
  updated_at timestamptz not null default now()
);
insert into public.page_views (id, total) values (1, 0) on conflict (id) do nothing;

create or replace function public.increment_page_views()
returns void
language sql
security definer
set search_path = public
as $$
  update public.page_views set total = total + 1, updated_at = now() where id = 1;
$$;
revoke all on function public.increment_page_views() from public;
grant execute on function public.increment_page_views() to service_role;

alter table public.projects enable row level security;
alter table public.site_settings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.page_views enable row level security;

-- The app uses the server-only service role key. No anonymous table policies are required.
insert into public.projects (slug,title,category,summary,details,stack,featured,published,sort_order) values
  ('edu-collab','Edu Collab','Learning platform','A shared study space that brings students and tutors together.',array['Connects students with tutors for personalized study sessions, course registration, and note management.','Collaborative workspace supports synchronous editing, shared notes, and task tracking.','Includes secure payments, JWT-based authentication, and topic-based discussion forums.'],array['React','Node.js','MongoDB','Express','Firebase Auth','Tailwind CSS'],true,true,1),
  ('car-rental','Car Rental','Booking experience','A rental platform for finding, booking, and managing cars.',array['Search, sort, and filter available cars with date-aware browsing.','Separate dashboards support customer bookings and car management.','Charts, alerts, and small motion details help make the interface easier to use.'],array['React','Tailwind CSS','MongoDB','Express','Firebase Auth','date-fns','Chart.js','SweetAlert2','AOS'],true,true,2),
  ('chill-gamer','Chill Gamer','Game review platform','A place to discover, write, and filter game reviews.',array['Review pages bring ratings, descriptions, and game details together.','Visitors can explore and filter reviews around their interests.','The responsive interface is built to stay clear across screen sizes.'],array['Tailwind CSS','Responsive UI'],true,true,3)
on conflict (slug) do nothing;

insert into public.site_settings (key,value) values
  ('displayName','Sazzad Hossain'),
  ('heroLine','Frontend developer · Dhaka, Bangladesh'),
  ('heroIntro','I build thoughtful interfaces — and bring ideas to life.'),
  ('availability','Open to frontend opportunities'),
  ('email','sazzadador@gmail.com')
on conflict (key) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('project-covers', 'project-covers', true, 5242880, array['image/png','image/jpeg','image/webp','image/avif'])
on conflict (id) do update set public = true, file_size_limit = 5242880;
