-- Migration: Add leader & player UID fields to tournament_registrations
-- Run this in your Supabase SQL Editor

ALTER TABLE public.tournament_registrations
  ADD COLUMN IF NOT EXISTS leader_name text,
  ADD COLUMN IF NOT EXISTS leader_uid  text,
  ADD COLUMN IF NOT EXISTS player_uids text;
