-- Helper functions for wallet balance management

-- Function to increment wallet balance (for deposits)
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
        -- Create wallet if it doesn't exist
        INSERT INTO public.user_wallets (user_id, balance)
        VALUES (p_user_id, p_amount);
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to decrement wallet balance (for withdrawals)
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
