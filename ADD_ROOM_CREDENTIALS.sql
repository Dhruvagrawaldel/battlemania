-- ============================================================
-- ROOM CREDENTIALS MIGRATION
-- Run this in your Supabase SQL Editor
-- ============================================================

-- 1. Add room credential columns to tournaments table
ALTER TABLE public.tournaments
    ADD COLUMN IF NOT EXISTS room_id TEXT,
    ADD COLUMN IF NOT EXISTS room_password TEXT,
    ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT FALSE;

-- 2. Allow admins to update tournaments (room details)
DROP POLICY IF EXISTS "Admin Update Tournaments" ON public.tournaments;
CREATE POLICY "Admin Update Tournaments" ON public.tournaments
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- 3. Allow admins to insert tournaments
DROP POLICY IF EXISTS "Admin Insert Tournaments" ON public.tournaments;
CREATE POLICY "Admin Insert Tournaments" ON public.tournaments
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );
