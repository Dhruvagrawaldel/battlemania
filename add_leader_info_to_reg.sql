-- Add leader details to tournament registrations
ALTER TABLE public.tournament_registrations 
ADD COLUMN IF NOT EXISTS leader_name TEXT,
ADD COLUMN IF NOT EXISTS leader_uid TEXT,
ADD COLUMN IF NOT EXISTS player_uids TEXT; -- Can store comma-separated or just one as requested
