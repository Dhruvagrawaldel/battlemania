-- FIX FOR STATUS CHECK CONSTRAINT ERROR
-- This script fixes the "violates check constraint wallet_transactions_status_check" error
-- by ensuring the constraint allows both 'completed'/'failed' and 'approved'/'rejected' if needed.

-- 1. Drop the old constraint
ALTER TABLE public.wallet_transactions 
DROP CONSTRAINT IF EXISTS wallet_transactions_status_check;

-- 2. Re-add the constraint with all necessary status values
-- Including 'completed', 'failed', 'pending', 'cancelled', and 'approved', 'rejected' for compatibility
ALTER TABLE public.wallet_transactions 
ADD CONSTRAINT wallet_transactions_status_check 
CHECK (status IN ('pending', 'completed', 'failed', 'cancelled', 'approved', 'rejected'));

-- 3. Also fix withdrawal_requests status check if it exists
ALTER TABLE public.withdrawal_requests 
DROP CONSTRAINT IF EXISTS withdrawal_requests_status_check;

ALTER TABLE public.withdrawal_requests 
ADD CONSTRAINT withdrawal_requests_status_check 
CHECK (status IN ('pending', 'processing', 'completed', 'rejected', 'approved', 'failed'));

-- 4. Verify the change
SELECT 'Status constraints updated successfully' as result;
