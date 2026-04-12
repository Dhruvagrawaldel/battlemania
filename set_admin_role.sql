-- Make a user an admin
-- Replace 'YOUR_USER_EMAIL' with the actual email address

-- Option 1: If you know your user ID
UPDATE public.profiles 
SET role = 'admin' 
WHERE id = 'YOUR_USER_ID_HERE';

-- Option 2: If you know your email (recommended)
UPDATE public.profiles 
SET role = 'admin' 
WHERE id = (
    SELECT id 
    FROM auth.users 
    WHERE email = 'YOUR_EMAIL_HERE'
);

-- Verify the change
SELECT 
    p.id,
    p.username,
    p.full_name,
    p.role,
    u.email
FROM public.profiles p
JOIN auth.users u ON p.id = u.id
WHERE p.role = 'admin';
