-- Complete Setup for Wallet & Admin System
-- Run this ENTIRE script in Supabase SQL Editor to fix all missing tables/functions/permissions.

-- 1. Create Wallet Tables
CREATE TABLE IF NOT EXISTS public.user_wallets (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    balance decimal(12, 2) DEFAULT 0.00 NOT NULL CHECK (balance >= 0),
    upi_id text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.wallet_transactions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    type text CHECK (type IN ('deposit', 'withdrawal')) NOT NULL,
    amount decimal(12, 2) NOT NULL CHECK (amount > 0),
    status text CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')) DEFAULT 'pending',
    upi_id text,
    transaction_ref text,
    notes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.withdrawal_requests (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    amount decimal(12, 2) NOT NULL CHECK (amount > 0),
    upi_id text NOT NULL,
    status text CHECK (status IN ('pending', 'processing', 'completed', 'rejected')) DEFAULT 'pending',
    admin_notes text,
    transaction_id uuid REFERENCES public.wallet_transactions(id),
    created_at timestamptz DEFAULT now(),
    processed_at timestamptz
);

-- 2. Create Wallet Functions (RPC)
CREATE OR REPLACE FUNCTION public.increment_wallet_balance(
    p_user_id uuid,
    p_amount decimal
)
RETURNS void AS $$
BEGIN
    UPDATE public.user_wallets
    SET balance = balance + p_amount,
        updated_at = now()
    WHERE user_id = p_user_id;
    
    IF NOT FOUND THEN
        INSERT INTO public.user_wallets (user_id, balance)
        VALUES (p_user_id, p_amount);
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.decrement_wallet_balance(
    p_user_id uuid,
    p_amount decimal
)
RETURNS void AS $$
BEGIN
    UPDATE public.user_wallets
    SET balance = balance - p_amount,
        updated_at = now()
    WHERE user_id = p_user_id
    AND balance >= p_amount;
    
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Insufficient balance or wallet not found';
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Enable RLS
ALTER TABLE public.user_wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.withdrawal_requests ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies (Drop first to avoid errors)
DROP POLICY IF EXISTS "Users can view own wallet" ON public.user_wallets;
CREATE POLICY "Users can view own wallet" ON public.user_wallets FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins view all wallets" ON public.user_wallets;
CREATE POLICY "Admins view all wallets" ON public.user_wallets FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Admins update all wallets" ON public.user_wallets;
CREATE POLICY "Admins update all wallets" ON public.user_wallets FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Users view own transactions" ON public.wallet_transactions;
CREATE POLICY "Users view own transactions" ON public.wallet_transactions FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins view all transactions" ON public.wallet_transactions;
CREATE POLICY "Admins view all transactions" ON public.wallet_transactions FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Admins update all transactions" ON public.wallet_transactions;
CREATE POLICY "Admins update all transactions" ON public.wallet_transactions FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Users view own withdrawals" ON public.withdrawal_requests;
CREATE POLICY "Users view own withdrawals" ON public.withdrawal_requests FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins view all withdrawals" ON public.withdrawal_requests;
CREATE POLICY "Admins view all withdrawals" ON public.withdrawal_requests FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

DROP POLICY IF EXISTS "Admins update all withdrawals" ON public.withdrawal_requests;
CREATE POLICY "Admins update all withdrawals" ON public.withdrawal_requests FOR UPDATE USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);
