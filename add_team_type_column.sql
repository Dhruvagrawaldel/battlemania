-- Add team_type column to tournaments table
ALTER TABLE public.tournaments
ADD COLUMN IF NOT EXISTS team_type text DEFAULT 'squad';

-- Add check constraint for valid team types
ALTER TABLE public.tournaments DROP CONSTRAINT IF EXISTS tournaments_team_type_check;
ALTER TABLE public.tournaments ADD CONSTRAINT tournaments_team_type_check
CHECK (team_type IN ('solo', 'duo', 'squad'));
