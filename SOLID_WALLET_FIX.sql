-- CRITICAL FIX: AUTOMATIC WALLET UPDATES
-- Run this in Supabase SQL Editor to make the wallet "Fully Automatic".

-- 1. FIX THE STATUS CONSTRAINT (Allow all required statuses)
ALTER TABLE public.wallet_transactions DROP CONSTRAINT IF EXISTS wallet_transactions_status_check;
ALTER TABLE public.wallet_transactions ADD CONSTRAINT wallet_transactions_status_check 
CHECK (status IN ('pending', 'processing', 'completed', 'failed', 'cancelled', 'approved', 'rejected'));

-- 2. CREATE THE AUTO-SYNC FUNCTION
-- This calculates balance as: (Total Completed Deposits) - (Total Pending/Completed Withdrawals)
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
    
    -- Update the wallet
    INSERT INTO public.user_wallets (user_id, balance, updated_at)
    VALUES (p_user_id, v_total_deposits - v_total_withdrawals, now())
    ON CONFLICT (user_id) 
    DO UPDATE SET 
        balance = v_total_deposits - v_total_withdrawals,
        updated_at = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. CREATE THE TRIGGER FUNCTION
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

-- 4. ATTACH THE TRIGGER
DROP TRIGGER IF EXISTS tr_wallet_auto_sync ON public.wallet_transactions;
CREATE TRIGGER tr_wallet_auto_sync
AFTER INSERT OR UPDATE OR DELETE ON public.wallet_transactions
FOR EACH ROW EXECUTE FUNCTION public.tr_sync_wallet_on_change();

-- 5. INITIAL SYNC (Fix everyone's balance right now)
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN SELECT id FROM public.profiles LOOP
        PERFORM public.recalculate_user_balance(r.id);
    END LOOP;
END $$;

-- 6. ENSURE REALTIME IS ENABLED
ALTER PUBLICATION supabase_realtime ADD TABLE user_wallets;
ALTER PUBLICATION supabase_realtime ADD TABLE wallet_transactions;
EXCEPTION WHEN OTHERS THEN NULL;

SELECT 'Wallet is now FULLY AUTOMATIC. Balance will update instantly on any transaction change.' as status;
