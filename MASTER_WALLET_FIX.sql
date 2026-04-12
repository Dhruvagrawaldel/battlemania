-- MASTER RPC: PROCESS TRANSACTION
-- This function handles balance increment AND status update in one atomic go.
-- This prevents "partial success" where balance is added but status stays pending.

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

    -- 2. Status update will fire the 'tr_wallet_auto_sync' trigger

    -- 3. Update transaction status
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

-- MASTER RPC: REJECT TRANSACTION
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

    -- Withdrawal refund is handled automatically by the 'tr_wallet_auto_sync' trigger
    -- when status changes from 'pending' to 'failed'
    IF v_type = 'withdrawal' THEN
        -- Update withdrawal_requests table as well
        UPDATE public.withdrawal_requests 
        SET status = 'rejected',
            admin_notes = p_reason
        WHERE user_id = v_user_id AND amount = v_amount AND status = 'pending';
    END IF;

    -- Update status
    UPDATE public.wallet_transactions 
    SET status = 'failed',
        rejection_reason = p_reason,
        processed_by = p_admin_id,
        updated_at = now()
    WHERE id = p_transaction_id;

    RETURN json_build_object(
        'success', true, 
        'user_id', v_user_id, 
        'amount', v_amount,
        'type', v_type
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ALSO FIX THE STATUS CONSTRAINT PERMANENTLY
ALTER TABLE public.wallet_transactions DROP CONSTRAINT IF EXISTS wallet_transactions_status_check;
ALTER TABLE public.wallet_transactions ADD CONSTRAINT wallet_transactions_status_check 
CHECK (status IN ('pending', 'completed', 'failed', 'cancelled', 'approved', 'rejected'));

-- ENSURE REALTIME IS ACTIVE FOR BALANCES
ALTER PUBLICATION supabase_realtime ADD TABLE user_wallets;
ALTER PUBLICATION supabase_realtime ADD TABLE wallet_transactions;
EXCEPTION WHEN OTHERS THEN NULL;
