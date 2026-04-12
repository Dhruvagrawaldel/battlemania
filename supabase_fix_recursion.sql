-- Fix infinite recursion in profiles RLS policy
-- By using the SECURITY DEFINER function is_admin(), we avoid querying the table directly in its own policy

DROP POLICY IF EXISTS "Admins manage all profiles" ON public.profiles;

CREATE POLICY "Admins manage all profiles" ON public.profiles
FOR ALL USING (public.is_admin());
