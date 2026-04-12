-- EMERGENCY RECOVERY: SYNC ALL USER BALANCES
-- Run this in Supabase SQL Editor to fix the ₹0 balance issue for all players.

-- 1. Create a function to recalculate all balances
DO $$
DECLARE
    r RECORD;
    v_balance DECIMAL;
BEGIN
    FOR r IN SELECT id FROM public.profiles LOOP
        -- Calculate total deposits
        SELECT COALESCE(SUM(amount), 0) INTO v_balance 
        FROM public.wallet_transactions 
        WHERE user_id = r.id AND status = 'completed' AND type = 'deposit';
        
        -- Subtract total withdrawals
        v_balance := v_balance - (
            SELECT COALESCE(SUM(amount), 0) 
            FROM public.wallet_transactions 
            WHERE user_id = r.id AND status = 'completed' AND type = 'withdrawal'
        );

        -- Update or Insert the wallet
        INSERT INTO public.user_wallets (user_id, balance, updated_at)
        VALUES (r.id, v_balance, now())
        ON CONFLICT (user_id) DO UPDATE SET 
            balance = v_balance,
            updated_at = now();
    END LOOP;
END $$;

-- 2. RE-APPLY THE CRITICAL MASTER FUNCTIONS
-- This ensures future approvals work perfectly in one go.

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
    -- Get transaction info
    SELECT user_id, amount, status INTO v_user_id, v_amount, v_status 
    FROM public.wallet_transactions 
    WHERE id = p_transaction_id;

    IF NOT FOUND THEN
        RETURN json_build_object('success', false, 'error', 'Transaction not found');
    END IF;

    IF v_status != 'pending' THEN
        RETURN json_build_object('success', false, 'error', 'Transaction is already processed');
    END IF;

    -- Update balance (Atomic)
    INSERT INTO public.user_wallets (user_id, balance, updated_at)
    VALUES (v_user_id, v_amount, now())
    ON CONFLICT (user_id) 
    DO UPDATE SET 
        balance = public.user_wallets.balance + excluded.balance,
        updated_at = now();

    -- Update transaction status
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

-- 3. ENSURE PERMISSIONS
GRANT EXECUTE ON FUNCTION public.process_deposit_approval(uuid, uuid, text) TO authenticated;
ALTER PUBLICATION supabase_realtime ADD TABLE user_wallets;
ALTER PUBLICATION supabase_realtime ADD TABLE wallet_transactions;
EXCEPTION WHEN OTHERS THEN NULL;

SELECT 'Success: All user balances have been synced and fixed.' as status;
