-- Add image_url column to tournaments table if it doesn't exist
ALTER TABLE public.tournaments
ADD COLUMN IF NOT EXISTS image_url text;
