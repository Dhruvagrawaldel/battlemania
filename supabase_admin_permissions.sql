-- Admin Permissions for Wallet System

-- Allow admins to view all wallets
CREATE POLICY "Admins can view all wallets" ON public.user_wallets
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

-- Allow admins to modify wallets (for manual balance adjustments if needed)
CREATE POLICY "Admins can update wallets" ON public.user_wallets
FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

-- Allow admins to view all transactions
CREATE POLICY "Admins can view all transactions" ON public.wallet_transactions
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

-- Allow admins to update transactions (approve/reject)
CREATE POLICY "Admins can update transactions" ON public.wallet_transactions
FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

-- Allow admins to view all withdrawal requests
CREATE POLICY "Admins can view all withdrawal requests" ON public.withdrawal_requests
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

-- Allow admins to update withdrawal requests
CREATE POLICY "Admins can update withdrawal requests" ON public.withdrawal_requests
FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);
