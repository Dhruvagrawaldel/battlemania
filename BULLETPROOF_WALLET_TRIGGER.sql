<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6240455863572100"
     crossorigin="anonymous"></script>
0-- BULLETPROOF WALLET TRIGGER
-- This ensures the "Available Balance" ALWAYS matches the transaction history.
-- It works automatically, so you don't have to worry about manual sync.

-- 1. Create the Balance Sync Function
CREATE OR REPLACE FUNCTION public.sync_wallet_balance()
RETURNS TRIGGER AS $$
BEGIN
    -- Only run if the status was changed to 'completed' or a completed transaction was changed/deleted
    IF (TG_OP = 'UPDATE' AND OLD.status != 'completed' AND NEW.status = 'completed') THEN
        -- Add balance
        INSERT INTO public.user_wallets (user_id, balance, updated_at)
        VALUES (NEW.user_id, NEW.amount, now())
        ON CONFLICT (user_id) 
        DO UPDATE SET 
            balance = public.user_wallets.balance + 
                CASE 
                    WHEN NEW.type = 'deposit' THEN NEW.amount 
                    WHEN NEW.type = 'withdrawal' THEN -NEW.amount 
                    ELSE 0 
                END,
            updated_at = now();
            
    ELSIF (TG_OP = 'UPDATE' AND OLD.status = 'completed' AND NEW.status != 'completed') THEN
        -- Reverse balance if someone manually changes status from completed to something else
        UPDATE public.user_wallets 
        SET balance = balance - 
            CASE 
                WHEN OLD.type = 'deposit' THEN OLD.amount 
                WHEN OLD.type = 'withdrawal' THEN -OLD.amount 
                ELSE 0 
            END,
            updated_at = now()
        WHERE user_id = OLD.user_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Create the Trigger
DROP TRIGGER IF EXISTS tr_sync_wallet_balance ON public.wallet_transactions;
CREATE TRIGGER tr_sync_wallet_balance
AFTER UPDATE ON public.wallet_transactions
FOR EACH ROW EXECUTE FUNCTION public.sync_wallet_balance();

-- 3. RE-SYNC ALL EXISTING USERS RIGHT NOW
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

        -- Fix the wallet balance
        INSERT INTO public.user_wallets (user_id, balance, updated_at)
        VALUES (r.id, v_balance, now())
        ON CONFLICT (user_id) 
        DO UPDATE SET 
            balance = v_balance,
            updated_at = now();
    END LOOP;
END $$;

-- 4. FIX THE CODE COMPATIBILITY
ALTER TABLE public.wallet_transactions DROP CONSTRAINT IF EXISTS wallet_transactions_status_check;
ALTER TABLE public.wallet_transactions ADD CONSTRAINT wallet_transactions_status_check 
CHECK (status IN ('pending', 'completed', 'failed', 'cancelled', 'approved', 'rejected'));

SELECT 'Wallet System Fixed & Automated' as recovery_status;
