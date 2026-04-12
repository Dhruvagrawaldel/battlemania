-- Run this SQL in your Supabase SQL Editor to set your user as admin
-- Replace 'your-email@example.com' with your actual email

UPDATE public.profiles
SET role = 'admin'
WHERE id = (
    SELECT id FROM auth.users 
    WHERE email = 'your-email@example.com'
);

-- Verify the update - shows all admin users
SELECT id, email, role FROM public.profiles WHERE role = 'admin';
