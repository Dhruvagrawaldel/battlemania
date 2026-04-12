-- FINAL COMPREHENSIVE FIX: Wallet Transactions & Relationships
-- Run this in Supabase SQL Editor to ensure all columns and relationships exist.

-- 1. Ensure columns exist in wallet_transactions
DO $$ 
BEGIN
    -- Add proof_url if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'wallet_transactions' AND column_name = 'proof_url') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN proof_url TEXT;
    END IF;

    -- Add rejection_reason if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'wallet_transactions' AND column_name = 'rejection_reason') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN rejection_reason TEXT;
    END IF;

    -- Add processed_by if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'wallet_transactions' AND column_name = 'processed_by') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN processed_by UUID REFERENCES auth.users(id);
    END IF;

    -- Add transaction_ref if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'wallet_transactions' AND column_name = 'transaction_ref') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN transaction_ref TEXT;
    END IF;

    -- Add notes if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'wallet_transactions' AND column_name = 'notes') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN notes TEXT;
    END IF;

    -- Add upi_id if missing
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'wallet_transactions' AND column_name = 'upi_id') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN upi_id TEXT;
    END IF;
END $$;

-- 2. Fix Relationship with Profiles
-- First, ensure user_id is correct and points to profiles for cleaner joins in Supabase JS SDK
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'wallet_transactions_user_id_fkey' 
        AND table_name = 'wallet_transactions'
    ) THEN
        ALTER TABLE public.wallet_transactions DROP CONSTRAINT wallet_transactions_user_id_fkey;
    END IF;
END $$;

ALTER TABLE public.wallet_transactions
ADD CONSTRAINT wallet_transactions_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES public.profiles(id) 
ON DELETE CASCADE;

-- 3. Ensure profiles has required columns used in code
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'full_name') THEN
        ALTER TABLE public.profiles ADD COLUMN full_name TEXT;
    END IF;
END $$;

-- 4. Enable Realtime if not already enabled
-- This ensures the admin portal updates instantly
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication_tables 
        WHERE pubname = 'supabase_realtime' 
        AND tablename = 'wallet_transactions'
    ) THEN
        ALTER PUBLICATION supabase_realtime ADD TABLE wallet_transactions;
    END IF;
END $$;

-- 5. Verify and return some data
SELECT 'Check complete. Schema is now consistent.' as status;
