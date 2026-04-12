-- Add entry_fee to tournaments
ALTER TABLE public.tournaments 
ADD COLUMN IF NOT EXISTS entry_fee integer DEFAULT 0;

-- PAYMENTS TABLE
CREATE TABLE IF NOT EXISTS public.payments (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    tournament_id uuid REFERENCES public.tournaments(id) ON DELETE CASCADE NOT NULL,
    team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL, -- Keep record even if team deleted? Or cascade?
    amount integer NOT NULL,
    currency text DEFAULT 'INR',
    provider_order_id text,
    provider_payment_id text,
    status text CHECK (status IN ('pending', 'authorized', 'captured', 'failed')) DEFAULT 'pending',
    signature text,
    created_at timestamptz DEFAULT now()
);

-- PLATFORM WALLET (Single record for MVP)
CREATE TABLE IF NOT EXISTS public.platform_wallet (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    balance decimal(12, 2) DEFAULT 0.00,
    updated_at timestamptz DEFAULT now()
);

-- Initialize wallet if empty
INSERT INTO public.platform_wallet (balance)
SELECT 0.00
WHERE NOT EXISTS (SELECT 1 FROM public.platform_wallet);

-- PAYOUTS TABLE
CREATE TABLE IF NOT EXISTS public.payouts (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    tournament_id uuid REFERENCES public.tournaments(id) ON DELETE CASCADE,
    team_id uuid REFERENCES public.teams(id) ON DELETE SET NULL,
    amount integer NOT NULL,
    status text CHECK (status IN ('pending', 'processing', 'paid', 'failed')) DEFAULT 'pending',
    transaction_ref text, -- Reference to manual transfer or payout ID
    created_at timestamptz DEFAULT now()
);

-- RLS POLICIES

-- Payments: Captains can see their own payments, Admins see all
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view all payments" ON public.payments
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Captains view own team payments" ON public.payments
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.teams 
        WHERE id = public.payments.team_id AND captain_id = auth.uid()
    )
);

-- Wallet: Admin only
ALTER TABLE public.platform_wallet ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view wallet" ON public.platform_wallet
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Payouts: Admin view all, Captain view own
ALTER TABLE public.payouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins view all payouts" ON public.payouts
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

CREATE POLICY "Captains view own team payouts" ON public.payouts
FOR SELECT USING (
    EXISTS (
        SELECT 1 FROM public.teams 
        WHERE id = public.payouts.team_id AND captain_id = auth.uid()
    )
);
