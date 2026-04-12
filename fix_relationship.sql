-- COMPREHENSIVE FIX: Wallet Transactions Relationship Error
-- Run this in Supabase SQL Editor to fix "Could not find a relationship" error

-- Step 1: Drop existing foreign key constraint
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'wallet_transactions_user_id_fkey' 
        AND table_name = 'wallet_transactions'
    ) THEN
        ALTER TABLE public.wallet_transactions DROP CONSTRAINT wallet_transactions_user_id_fkey;
        RAISE NOTICE 'Dropped existing foreign key constraint';
    END IF;
END $$;

-- Step 2: Ensure the user_id column exists and is UUID type
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'wallet_transactions' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE public.wallet_transactions ADD COLUMN user_id UUID;
        RAISE NOTICE 'Added user_id column';
    END IF;
END $$;

-- Step 3: Add the correct foreign key constraint pointing to profiles table
ALTER TABLE public.wallet_transactions
ADD CONSTRAINT wallet_transactions_user_id_fkey 
FOREIGN KEY (user_id) 
REFERENCES public.profiles(id) 
ON DELETE CASCADE;

-- Step 4: Create index for better performance
CREATE INDEX IF NOT EXISTS idx_wallet_transactions_user_id 
ON public.wallet_transactions(user_id);

-- Step 5: Verify the relationship
SELECT
    tc.table_name AS "Table", 
    kcu.column_name AS "Column", 
    ccu.table_name AS "References Table",
    ccu.column_name AS "References Column"
FROM 
    information_schema.table_constraints AS tc 
    JOIN information_schema.key_column_usage AS kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage AS ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
WHERE 
    tc.constraint_type = 'FOREIGN KEY' 
    AND tc.table_name = 'wallet_transactions'
    AND kcu.column_name = 'user_id';

-- Step 6: Check if there are any transactions
SELECT COUNT(*) as total_transactions FROM public.wallet_transactions;

-- Step 7: Sample query to verify the join works
SELECT 
    wt.id,
    wt.type,
    wt.amount,
    wt.status,
    p.username,
    p.full_name
FROM public.wallet_transactions wt
LEFT JOIN public.profiles p ON wt.user_id = p.id
LIMIT 5;
