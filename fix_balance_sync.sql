-- BALANCE SYNC & REALTIME FIX
-- Run this in Supabase SQL Editor to ensure balance updates work and show up instantly.

-- 1. Ensure user_wallets is in the realtime publication
DO $$
BEGIN
    -- Check if user_wallets is already in the publication
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
        AND tablename = 'user_wallets'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE user_wallets;
    END IF;
END $$;

-- 2. Fix RPC Permissions (Ensure it can be called by admins)
GRANT EXECUTE ON FUNCTION public.increment_wallet_balance(uuid, decimal) TO authenticated;
GRANT EXECUTE ON FUNCTION public.decrement_wallet_balance(uuid, decimal) TO authenticated;

-- 3. Ensure RLS allows admins to manage wallets if RPC fails
-- Using both profiles role and admin_users table for maximum compatibility
DROP POLICY IF EXISTS "Admins update all wallets" ON public.user_wallets;
CREATE POLICY "Admins update all wallets" ON public.user_wallets 
FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    OR 
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Admins insert all wallets" ON public.user_wallets;
CREATE POLICY "Admins insert all wallets" ON public.user_wallets 
FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
    OR 
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

-- 4. Verify existing data
SELECT 'Balance sync setup complete. Realtime enabled for user_wallets.' as status;
