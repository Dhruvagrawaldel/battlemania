-- ============================================================
-- WALLET APPROVAL SYSTEM - COMPLETE SETUP
-- This file ensures the deposit approval flow works correctly
-- Run this in your Supabase SQL Editor
-- ============================================================

-- 1. ENSURE WALLET TRANSACTIONS TABLE EXISTS
CREATE TABLE IF NOT EXISTS public.wallet_transactions (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    type text CHECK (type IN ('deposit', 'withdrawal')) NOT NULL,
    amount decimal(12, 2) NOT NULL,
    status text CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled', 'approved', 'rejected')) DEFAULT 'pending',
    proof_url text,
    transaction_ref text,
    upi_id text,
    bank_details text,
    rejection_reason text,
    notes text,
    processed_by uuid REFERENCES auth.users(id),
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 2. ENSURE USER WALLETS TABLE EXISTS
CREATE TABLE IF NOT EXISTS public.user_wallets (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    balance decimal(12, 2) DEFAULT 0.00,
    upi_id text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- 3. CREATE THE BALANCE RECALCULATION FUNCTION
-- This calculates: (Total Completed Deposits) - (Total Pending/Completed Withdrawals)
CREATE OR REPLACE FUNCTION public.recalculate_user_balance(p_user_id uuid)
RETURNS void AS $$
DECLARE
    v_total_deposits decimal;
    v_total_withdrawals decimal;
BEGIN
    -- Sum all completed deposits
    SELECT COALESCE(SUM(amount), 0) INTO v_total_deposits 
    FROM public.wallet_transactions 
    WHERE user_id = p_user_id AND status = 'completed' AND type = 'deposit';
    
    -- Sum all withdrawals that are NOT failed/cancelled (counts pending as well to reserve funds)
    SELECT COALESCE(SUM(amount), 0) INTO v_total_withdrawals 
    FROM public.wallet_transactions 
    WHERE user_id = p_user_id 
    AND type = 'withdrawal' 
    AND status IN ('pending', 'processing', 'completed', 'approved');
    
    -- Update the wallet (insert or update)
    INSERT INTO public.user_wallets (user_id, balance, updated_at)
    VALUES (p_user_id, v_total_deposits - v_total_withdrawals, now())
    ON CONFLICT (user_id) 
    DO UPDATE SET 
        balance = v_total_deposits - v_total_withdrawals,
        updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. CREATE THE TRIGGER FUNCTION
CREATE OR REPLACE FUNCTION public.tr_sync_wallet_on_change()
RETURNS TRIGGER AS $$
BEGIN
    -- Recalculate for the affected user
    IF (TG_OP = 'DELETE') THEN
        PERFORM public.recalculate_user_balance(OLD.user_id);
        RETURN OLD;
    ELSE
        PERFORM public.recalculate_user_balance(NEW.user_id);
        -- Handle case where user_id might change (rare)
        IF (TG_OP = 'UPDATE' AND OLD.user_id != NEW.user_id) THEN
            PERFORM public.recalculate_user_balance(OLD.user_id);
        END IF;
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 5. ATTACH THE TRIGGER
DROP TRIGGER IF EXISTS tr_wallet_auto_sync ON public.wallet_transactions;
CREATE TRIGGER tr_wallet_auto_sync
AFTER INSERT OR UPDATE OR DELETE ON public.wallet_transactions
FOR EACH ROW EXECUTE FUNCTION public.tr_sync_wallet_on_change();

-- 6. CREATE THE DEPOSIT APPROVAL RPC FUNCTION
CREATE OR REPLACE FUNCTION public.process_deposit_approval(
    p_transaction_id uuid,
    p_admin_id uuid,
    p_admin_notes text DEFAULT 'Approved by admin'
)
RETURNS json AS $$
DECLARE
    v_user_id uuid;
    v_amount decimal;
    v_status text;
BEGIN
    -- 1. Get transaction info
    SELECT user_id, amount, status INTO v_user_id, v_amount, v_status 
    FROM public.wallet_transactions 
    WHERE id = p_transaction_id;

    IF NOT FOUND THEN
        RETURN json_build_object('success', false, 'error', 'Transaction not found');
    END IF;

    IF v_status != 'pending' THEN
        RETURN json_build_object('success', false, 'error', 'Transaction is already processed');
    END IF;

    -- 2. Update transaction status to completed
    -- This will fire the trigger which recalculates the balance
    UPDATE public.wallet_transactions 
    SET status = 'completed',
        notes = p_admin_notes,
        processed_by = p_admin_id,
        updated_at = now()
    WHERE id = p_transaction_id;

    RETURN json_build_object(
        'success', true, 
        'user_id', v_user_id, 
        'amount', v_amount
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. CREATE THE TRANSACTION REJECTION RPC FUNCTION
CREATE OR REPLACE FUNCTION public.process_transaction_rejection(
    p_transaction_id uuid,
    p_admin_id uuid,
    p_reason text
)
RETURNS json AS $$
DECLARE
    v_user_id uuid;
    v_amount decimal;
    v_type text;
    v_status text;
BEGIN
    SELECT user_id, amount, type, status INTO v_user_id, v_amount, v_type, v_status 
    FROM public.wallet_transactions 
    WHERE id = p_transaction_id;

    IF NOT FOUND THEN
        RETURN json_build_object('success', false, 'error', 'Transaction not found');
    END IF;

    IF v_status != 'pending' THEN
        RETURN json_build_object('success', false, 'error', 'Transaction is already processed');
    END IF;

    -- Update status to failed - trigger will handle balance recalculation for withdrawals
    UPDATE public.wallet_transactions 
    SET status = 'failed',
        rejection_reason = p_reason,
        processed_by = p_admin_id,
        updated_at = now()
    WHERE id = p_transaction_id;

    -- If it was a withdrawal, also update withdrawal_requests
    IF v_type = 'withdrawal' THEN
        UPDATE public.withdrawal_requests 
        SET status = 'rejected',
            admin_notes = p_reason
        WHERE user_id = v_user_id AND amount = v_amount AND status = 'pending';
    END IF;

    RETURN json_build_object(
        'success', true, 
        'user_id', v_user_id,
        'type', v_type,
        'amount', v_amount
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8. SET UP RLS POLICIES
ALTER TABLE public.wallet_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_wallets ENABLE ROW LEVEL SECURITY;

-- Users can see their own transactions
DROP POLICY IF EXISTS "Users can view own wallet transactions" ON public.wallet_transactions;
CREATE POLICY "Users can view own wallet transactions" ON public.wallet_transactions
FOR SELECT USING (auth.uid() = user_id);

-- Users can see their own wallet
DROP POLICY IF EXISTS "Users can view own wallet" ON public.user_wallets;
CREATE POLICY "Users can view own wallet" ON public.user_wallets
FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own transactions (for deposit requests)
DROP POLICY IF EXISTS "Users can create deposit requests" ON public.wallet_transactions;
CREATE POLICY "Users can create deposit requests" ON public.wallet_transactions
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admins can view all transactions
DROP POLICY IF EXISTS "Admins can view all transactions" ON public.wallet_transactions;
CREATE POLICY "Admins can view all transactions" ON public.wallet_transactions
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- 9. GRANT PERMISSIONS
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO authenticated;

-- 10. ENABLE REALTIME
ALTER PUBLICATION supabase_realtime ADD TABLE wallet_transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE user_wallets;

-- 11. SYNC ALL EXISTING WALLETS
DO $$
DECLARE
    r RECORD;
BEGIN
    -- Create wallets for users who don't have one
    FOR r IN SELECT id FROM public.profiles LOOP
        BEGIN
            INSERT INTO public.user_wallets (user_id, balance, updated_at)
            VALUES (r.id, 0, now())
            ON CONFLICT (user_id) DO NOTHING;
        EXCEPTION WHEN OTHERS THEN NULL;
    END LOOP;
    
    -- Recalculate all balances
    FOR r IN SELECT DISTINCT user_id FROM public.wallet_transactions LOOP
        PERFORM public.recalculate_user_balance(r.user_id);
    END LOOP;
END $$;

-- 12. NOTIFICATIONS TABLE (if not exists)
CREATE TABLE IF NOT EXISTS public.user_notifications (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    message text NOT NULL,
    type text DEFAULT 'info',
    read boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

ALTER TABLE public.user_notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own notifications" ON public.user_notifications;
CREATE POLICY "Users can view own notifications" ON public.user_notifications
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own notifications" ON public.user_notifications;
CREATE POLICY "Users can insert own notifications" ON public.user_notifications
FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- SETUP COMPLETE
-- ============================================================
SELECT '✅ Wallet Approval System is now fully configured!' as status;
