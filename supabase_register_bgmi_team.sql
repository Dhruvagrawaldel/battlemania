-- BGMI Tournament Registration RPC (Atomic Wallet Deduction + Validation)
-- Prerequisites:
-- 1) tournaments.entry_fee (integer)
-- 2) user_wallets.balance (numeric/integer)
-- 3) tournament_registrations table exists

-- Ensure columns exist for BGMI registration data
ALTER TABLE public.tournament_registrations
ADD COLUMN IF NOT EXISTS team_name text,
ADD COLUMN IF NOT EXISTS leader_uid text,
ADD COLUMN IF NOT EXISTS member_uids jsonb,
ADD COLUMN IF NOT EXISTS payment_status text DEFAULT 'paid';

-- Helpful indexes for checks
CREATE INDEX IF NOT EXISTS idx_tournament_registrations_tournament_id
ON public.tournament_registrations (tournament_id);

CREATE INDEX IF NOT EXISTS idx_tournament_registrations_leader_uid
ON public.tournament_registrations (leader_uid);

-- RPC: register_bgmi_team
CREATE OR REPLACE FUNCTION public.register_bgmi_team(
    p_tournament_id uuid,
    p_team_name text,
    p_leader_uid text,
    p_member_uids jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_entry_fee integer;
    v_balance numeric;
    v_max_teams integer;
    v_registered_count integer;
    v_leader_exists integer;
    v_member_conflict integer;
    v_member_count integer;
BEGIN
    -- Basic validations
    IF p_team_name IS NULL OR length(trim(p_team_name)) = 0 THEN
        RAISE EXCEPTION 'Team name is required';
    END IF;

    IF p_leader_uid IS NULL OR length(trim(p_leader_uid)) = 0 THEN
        RAISE EXCEPTION 'Leader UID is required';
    END IF;

    IF p_leader_uid !~ '^[0-9]+$' THEN
        RAISE EXCEPTION 'Leader UID must be numeric';
    END IF;

    IF p_member_uids IS NULL OR jsonb_typeof(p_member_uids) <> 'array' THEN
        RAISE EXCEPTION 'Member UIDs must be an array';
    END IF;

    SELECT jsonb_array_length(p_member_uids) INTO v_member_count;
    IF v_member_count <> 4 THEN
        RAISE EXCEPTION 'Exactly 4 member UIDs are required';
    END IF;

    -- Ensure all member UIDs are numeric
    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements_text(p_member_uids) AS uid
        WHERE uid !~ '^[0-9]+$'
    ) THEN
        RAISE EXCEPTION 'Member UIDs must be numeric';
    END IF;

    -- Prevent duplicates inside member list
    IF EXISTS (
        SELECT 1
        FROM (
            SELECT uid, count(*)
            FROM jsonb_array_elements_text(p_member_uids) AS uid
            GROUP BY uid
            HAVING count(*) > 1
        ) AS dupes
    ) THEN
        RAISE EXCEPTION 'Duplicate member UIDs are not allowed';
    END IF;

    -- Prevent leader UID in member list
    IF EXISTS (
        SELECT 1
        FROM jsonb_array_elements_text(p_member_uids) AS uid
        WHERE uid = p_leader_uid
    ) THEN
        RAISE EXCEPTION 'Leader UID cannot be included in member list';
    END IF;

    -- Tournament checks
    SELECT entry_fee, max_teams
    INTO v_entry_fee, v_max_teams
    FROM public.tournaments
    WHERE id = p_tournament_id;

    IF v_entry_fee IS NULL THEN
        RAISE EXCEPTION 'Tournament not found';
    END IF;

    SELECT count(*)
    INTO v_registered_count
    FROM public.tournament_registrations
    WHERE tournament_id = p_tournament_id;

    IF v_registered_count >= v_max_teams THEN
        RAISE EXCEPTION 'Tournament full';
    END IF;

    -- Prevent same leader UID joining twice for same tournament
    SELECT count(*)
    INTO v_leader_exists
    FROM public.tournament_registrations
    WHERE tournament_id = p_tournament_id
      AND leader_uid = p_leader_uid;

    IF v_leader_exists > 0 THEN
        RAISE EXCEPTION 'Leader UID already registered for this tournament';
    END IF;

    -- Prevent member UID joining multiple teams (optional but enabled)
    SELECT count(*)
    INTO v_member_conflict
    FROM public.tournament_registrations
    WHERE tournament_id = p_tournament_id
      AND member_uids ?| (SELECT array_agg(uid) FROM jsonb_array_elements_text(p_member_uids) AS uid);

    IF v_member_conflict > 0 THEN
        RAISE EXCEPTION 'One or more member UIDs are already registered';
    END IF;

    -- Wallet balance check
    SELECT balance
    INTO v_balance
    FROM public.user_wallets
    WHERE user_id = auth.uid();

    IF v_balance IS NULL THEN
        RAISE EXCEPTION 'Wallet not found';
    END IF;

    IF v_balance < v_entry_fee THEN
        RAISE EXCEPTION 'Insufficient balance';
    END IF;

    -- Atomic deduction + registration
    UPDATE public.user_wallets
    SET balance = balance - v_entry_fee,
        updated_at = now()
    WHERE user_id = auth.uid();

    INSERT INTO public.tournament_registrations (
        tournament_id,
        team_id,
        team_name,
        leader_uid,
        member_uids,
        payment_status
    ) VALUES (
        p_tournament_id,
        NULL,
        p_team_name,
        p_leader_uid,
        p_member_uids,
        'paid'
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.register_bgmi_team(uuid, text, text, jsonb) TO authenticated;
