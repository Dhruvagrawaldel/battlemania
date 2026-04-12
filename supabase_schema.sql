-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES (Public Profiles)
create table public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  username text unique,
  avatar_url text,
  role text check (role in ('admin', 'captain', 'player')) default 'player',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- TEAMS
create table public.teams (
  id uuid default uuid_generate_v4() primary key,
  name text unique not null,
  captain_id uuid references public.profiles(id) not null,
  logo_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- TEAM MEMBERS
create table public.team_members (
  team_id uuid references public.teams(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (team_id, user_id)
);

-- TOURNAMENTS
create table public.tournaments (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  start_time timestamp with time zone not null,
  status text check (status in ('upcoming', 'ongoing', 'completed')) default 'upcoming',
  max_teams int not null default 16,
  format text check (format in ('knockout', 'round-robin')) default 'knockout',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- TOURNAMENT REGISTRATIONS
create table public.tournament_registrations (
  tournament_id uuid references public.tournaments(id) on delete cascade not null,
  team_id uuid references public.teams(id) on delete cascade not null,
  status text check (status in ('pending', 'approved')) default 'pending',
  registered_at timestamp with time zone default timezone('utc'::text, now()) not null,
  leader_name text,
  leader_uid  text,
  player_uids text,  -- stored as "Name (UID) | Name (UID) | Name (UID)"
  primary key (tournament_id, team_id)
);

-- MATCHES
create table public.matches (
  id uuid default uuid_generate_v4() primary key,
  tournament_id uuid references public.tournaments(id) on delete cascade not null,
  round int not null,
  team_a_id uuid references public.teams(id),
  team_b_id uuid references public.teams(id),
  score_a int default 0,
  score_b int default 0,
  winner_id uuid references public.teams(id),
  status text check (status in ('scheduled', 'live', 'completed')) default 'scheduled',
  start_time timestamp with time zone
);

-- Trigger to handle new user creation in auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, username, role)
  values (new.id, new.raw_user_meta_data->>'username', 'player');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable RLS
alter table public.users enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.tournaments enable row level security;
alter table public.tournament_registrations enable row level security;
alter table public.matches enable row level security;

-- Basic RLS Policies (Open Read, Authenticated Write for now)
create policy "Public Usage" on public.users for select using (true);
create policy "Public Teams" on public.teams for select using (true);
create policy "Authenticated Team Create" on public.teams for insert with check (auth.uid() = captain_id);
create policy "Public Tournaments" on public.tournaments for select using (true);
create policy "Public Matches" on public.matches for select using (true);
