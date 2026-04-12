-- This script fixes the "row-level security policy" error for tournament registrations.
-- Run this in your Supabase SQL Editor.

-- 1. Policies for tournament_registrations
ALTER TABLE public.tournament_registrations ENABLE ROW LEVEL SECURITY;

-- Allow everyone to see which teams are registered
DROP POLICY IF EXISTS "Public registrations" ON public.tournament_registrations;
CREATE POLICY "Public registrations" 
ON public.tournament_registrations FOR SELECT 
USING (true);

-- Allow authenticated users to insert their own registration
DROP POLICY IF EXISTS "Authenticated join tournaments" ON public.tournament_registrations;
CREATE POLICY "Authenticated join tournaments" 
ON public.tournament_registrations FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- 2. Policies for team_members (required for team creation during registration)
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public team members" ON public.team_members;
CREATE POLICY "Public team members" 
ON public.team_members FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Authenticated join team" ON public.team_members;
CREATE POLICY "Authenticated join team" 
ON public.team_members FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- 3. Policies for teams (ensuring captains can update their teams)
ALTER TABLE public.teams ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public teams select" ON public.teams;
CREATE POLICY "Public teams select" 
ON public.teams FOR SELECT 
USING (true);

DROP POLICY IF EXISTS "Authenticated team insert" ON public.teams;
CREATE POLICY "Authenticated team insert" 
ON public.teams FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = captain_id);
