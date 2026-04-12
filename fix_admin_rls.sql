-- Standardize Admin Check and Fix RLS for Wallet Transactions
-- This fixes the issue where admins can only see their own transactions

-- 1. Update is_admin function to check both admin_users and profiles
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Re-apply Wallet Transactions Policies
DROP POLICY IF EXISTS "Admins manage all transactions" ON public.wallet_transactions;
DROP POLICY IF EXISTS "Admins view all transactions" ON public.wallet_transactions;
DROP POLICY IF EXISTS "Admins update all transactions" ON public.wallet_transactions;

CREATE POLICY "Admins manage transactions" ON public.wallet_transactions
FOR ALL USING (public.is_admin());

-- 3. Re-apply Other Wallet Policies (Consistency Check)
DROP POLICY IF EXISTS "Admins view all wallets" ON public.user_wallets;
DROP POLICY IF EXISTS "Admins update all wallets" ON public.user_wallets;
CREATE POLICY "Admins manage wallets" ON public.user_wallets FOR ALL USING (public.is_admin());

DROP POLICY IF EXISTS "Admins view all withdrawals" ON public.withdrawal_requests;
DROP POLICY IF EXISTS "Admins update all withdrawals" ON public.withdrawal_requests;
CREATE POLICY "Admins manage withdrawals" ON public.withdrawal_requests FOR ALL USING (public.is_admin());

-- 4. Re-apply Notifications Policy
DROP POLICY IF EXISTS "Admins can insert notifications" ON public.user_notifications;
CREATE POLICY "Admins manage notifications" ON public.user_notifications FOR ALL USING (public.is_admin());

-- 5. Final Verification (Run this to see if the current user is an admin)
SELECT auth.uid() as current_user_id, public.is_admin() as is_admin_result;
