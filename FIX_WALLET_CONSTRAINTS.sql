-- ============================================================
-- FIX ALL WALLET TABLE ISSUES
-- Run this ONCE in Supabase SQL Editor
-- ============================================================

-- 1. Fix TYPE check constraint on wallet_transactions
ALTER TABLE public.wallet_transactions 
    DROP CONSTRAINT IF EXISTS wallet_transactions_type_check;
ALTER TABLE public.wallet_transactions 
    ADD CONSTRAINT wallet_transactions_type_check 
    CHECK (type IN ('deposit', 'withdrawal'));

-- 2. Fix STATUS check constraint on wallet_transactions
ALTER TABLE public.wallet_transactions 
    DROP CONSTRAINT IF EXISTS wallet_transactions_status_check;
ALTER TABLE public.wallet_transactions 
    ADD CONSTRAINT wallet_transactions_status_check 
    CHECK (status IN ('pending', 'processing', 'completed', 'approved', 'rejected', 'failed', 'cancelled'));

-- 3. Add missing columns to user_wallets
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='user_wallets' AND column_name='upi_id') THEN
        ALTER TABLE public.user_wallets ADD COLUMN upi_id text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='user_wallets' AND column_name='updated_at') THEN
        ALTER TABLE public.user_wallets ADD COLUMN updated_at timestamptz DEFAULT now();
    END IF;
END $$;

-- 4. Add missing columns to withdrawal_requests
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='withdrawal_requests' AND column_name='bank_details') THEN
        ALTER TABLE public.withdrawal_requests ADD COLUMN bank_details text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='withdrawal_requests' AND column_name='updated_at') THEN
        ALTER TABLE public.withdrawal_requests ADD COLUMN updated_at timestamptz DEFAULT now();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='withdrawal_requests' AND column_name='admin_notes') THEN
        ALTER TABLE public.withdrawal_requests ADD COLUMN admin_notes text;
    END IF;
END $$;

-- 5. Add missing columns to wallet_transactions
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='wallet_transactions' AND column_name='upi_id') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN upi_id text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='wallet_transactions' AND column_name='rejection_reason') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN rejection_reason text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='wallet_transactions' AND column_name='processed_by') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN processed_by uuid REFERENCES auth.users(id);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='wallet_transactions' AND column_name='updated_at') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN updated_at timestamptz DEFAULT now();
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='wallet_transactions' AND column_name='proof_url') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN proof_url text;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='wallet_transactions' AND column_name='transaction_ref') THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN transaction_ref text;
    END IF;
END $$;

-- 6. Verify everything looks correct
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_name IN ('user_wallets', 'wallet_transactions', 'withdrawal_requests')
ORDER BY table_name, ordinal_position;
