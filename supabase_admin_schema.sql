-- Update Tournament Schema for Admin Features

-- 1. Update Status Enum Check (This is tricky in Postgres, usually involves dropping constraints)
-- We'll try to drop the constraint and add a new one.
ALTER TABLE public.tournaments DROP CONSTRAINT IF EXISTS tournaments_status_check;
ALTER TABLE public.tournaments ADD CONSTRAINT tournaments_status_check 
CHECK (status IN ('draft', 'upcoming', 'ongoing', 'completed'));

-- 2. Add New Columns
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS game text DEFAULT 'TBD';
ALTER TABLE public.tournaments ADD COLUMN IF NOT EXISTS prize_pool integer DEFAULT 0;

-- 3. Update Payouts Table (Ensure it exists and has checks)
-- (Already created in previous step, but ensuring status check matches 'failed' if needed)
-- ALTER TABLE public.payouts DROP CONSTRAINT IF EXISTS payouts_status_check;
-- ALTER TABLE public.payouts ADD CONSTRAINT payouts_status_check
-- CHECK (status IN ('pending', 'processing', 'paid', 'failed'));

-- 4. Admin Audit Log (Optional but good for security)
CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    admin_id uuid REFERENCES public.profiles(id),
    action text NOT NULL,
    target_resource text,
    details jsonb,
    created_at timestamptz DEFAULT now()
);

-- RLS for Audit Logs (Admin View Only)
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins view audit logs" ON public.admin_audit_logs
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
-- Only system/postgres should insert strictly speaking, but for app level logging:
CREATE POLICY "Admins insert audit logs" ON public.admin_audit_logs
FOR INSERT WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);
