-- Extended Admin System Schema
-- Run this after the base admin_audit_logs

-- Admin Users Table (Enhanced)
CREATE TABLE IF NOT EXISTS public.admin_users (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
    role text CHECK (role IN ('super_admin', 'admin', 'moderator')) DEFAULT 'admin',
    permissions jsonb DEFAULT '[]'::jsonb,
    two_factor_enabled boolean DEFAULT false,
    two_factor_secret text,
    last_login_at timestamptz,
    last_login_ip inet,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Live Users Tracking
CREATE TABLE IF NOT EXISTS public.live_users_tracking (
    user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    status text CHECK (status IN ('online', 'playing', 'idle')) DEFAULT 'online',
    current_activity text,
    game_id uuid,
    location text,
    last_active_at timestamptz DEFAULT now(),
    session_start_at timestamptz DEFAULT now()
);

-- RLS Policies for admin_users
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all admin users" ON public.admin_users
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

CREATE POLICY "Super admins can manage admin users" ON public.admin_users
FOR ALL USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid() AND role = 'super_admin')
);

-- RLS Policies for live_users_tracking
ALTER TABLE public.live_users_tracking ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view live users" ON public.live_users_tracking
FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.admin_users WHERE user_id = auth.uid())
);

CREATE POLICY "Users can update own tracking" ON public.live_users_tracking
FOR ALL USING (auth.uid() = user_id);

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_admin(user_uuid uuid)
RETURNS boolean AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.admin_users 
        WHERE user_id = user_uuid
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_admin_users_user_id ON public.admin_users(user_id);
CREATE INDEX IF NOT EXISTS idx_admin_users_role ON public.admin_users(role);
CREATE INDEX IF NOT EXISTS idx_live_users_status ON public.live_users_tracking(status);
CREATE INDEX IF NOT EXISTS idx_live_users_last_active ON public.live_users_tracking(last_active_at DESC);
