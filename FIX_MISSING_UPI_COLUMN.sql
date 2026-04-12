-- Fix for "column user_wallets.upi_id does not exist" error

-- Add upi_id column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'user_wallets'
        AND column_name = 'upi_id'
    ) THEN
        ALTER TABLE public.user_wallets ADD COLUMN upi_id text;
    END IF;
END $$;

-- Verify it was added
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'user_wallets';
