-- Create Super Admin User
-- Replace 'YOUR_EMAIL@example.com' with your actual email address used to log in

INSERT INTO public.admin_users (user_id, role)
SELECT id, 'super_admin' 
FROM auth.users 
WHERE email = 'goyal6353@gmail.com' -- <--- CHANGE THIS EMAIL
ON CONFLICT (user_id) DO NOTHING;

-- Verify the admin was created
SELECT * FROM public.admin_users;
