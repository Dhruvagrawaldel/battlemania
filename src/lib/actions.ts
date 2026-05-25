'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { generateBracket } from '@/lib/bracket-generator'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAuth, requireAdmin } from '@/lib/auth'

export async function createTournament(formData: FormData) {
    await requireAdmin()
    const supabase = await createClient()

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const start_time = formData.get('start_time') as string
    const max_teams = parseInt(formData.get('max_teams') as string)
    const format = formData.get('format') as string

    const { data: tournament, error } = await supabase
        .from('tournaments')
        .insert({
            title,
            description,
            start_time,
            max_teams,
            format,
            status: 'upcoming'
        })
        .select()
        .single()

    if (error) {
        console.error('Error creating tournament:', error)
        return { error: error.message }
    }

    revalidatePath('/')
    redirect(`/`)
}



export async function createTeam(formData: FormData) {
    // RBAC: Any auth user can create a team (and become captain)
    const user = await requireAuth()
    const supabase = await createClient()

    const name = formData.get('name') as string
    const logo_url = formData.get('logo_url') as string

    // Create Team
    const { data: team, error: teamError } = await supabase
        .from('teams')
        .insert({
            name,
            captain_id: user.id,
            logo_url: logo_url || null,
        })
        .select()
        .single()

    if (teamError) {
        return { error: teamError.message }
    }

    // Add Captain as Member
    const { error: memberError } = await supabase.from('team_members').insert({
        team_id: team.id,
        user_id: user.id,
    })

    if (memberError) {
        return { error: memberError.message }
    }

    // Update User Role to Captain
    await supabase.from('profiles').update({ role: 'captain' }).eq('id', user.id)

    revalidatePath('/teams')
    redirect(`/`)
}

export async function registerTeam(
    tournamentId: string,
    teamId: string | null,
    teamName: string | null,
    leaderName?: string,
    leaderUid?: string,
    playerUids?: string
) {
    // Any authenticated user can register
    const user = await requireAuth()
    const supabase = await createClient()

    const adminSupabase = createAdminClient()
    const client = adminSupabase || supabase

    let resolvedTeamId = teamId

    // If no teamId provided, auto-create a team with the given teamName
    if (!resolvedTeamId) {
        if (!teamName?.trim()) {
            return { error: 'Please enter a team name.' }
        }

        // Create the team
        const { data: newTeam, error: teamCreateError } = await client
            .from('teams')
            .insert({
                name: teamName.trim(),
                captain_id: user.id,
            })
            .select('id')
            .single()

        if (teamCreateError) {
            return { error: `Could not create team: ${teamCreateError.message}` }
        }

        resolvedTeamId = newTeam.id

        // Add user as team member
        const { error: memberError } = await client.from('team_members').insert({
            team_id: resolvedTeamId,
            user_id: user.id,
        })

        if (memberError) {
             return { error: `Could not add you to the team: ${memberError.message}` }
        }

        // Upgrade role to captain
        await client.from('profiles').update({ role: 'captain' }).eq('id', user.id)
    } else {
        // Verify the user is actually the captain of this team
        const { data: team } = await supabase
            .from('teams')
            .select('captain_id')
            .eq('id', resolvedTeamId)
            .single()

        if (!team || team.captain_id !== user.id) {
            return { error: 'You must be the captain of this team to register it.' }
        }
    }

    // Check if user is already registered in this tournament (via any team they're in)
    const { data: userTeams } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', user.id)

    if (userTeams && userTeams.length > 0) {
        const userTeamIds = userTeams.map(t => t.team_id)
        const { data: existingReg } = await client
            .from('tournament_registrations')
            .select('team_id')
            .eq('tournament_id', tournamentId)
            .in('team_id', userTeamIds)
            .maybeSingle()

        if (existingReg) {
            return { error: 'You are already registered for this tournament.' }
        }
    }

    // Also check if the resolved team is already registered
    const { data: teamReg } = await client
        .from('tournament_registrations')
        .select('team_id')
        .eq('tournament_id', tournamentId)
        .eq('team_id', resolvedTeamId!)
        .maybeSingle()

    if (teamReg) {
        return { error: 'This team is already registered for this tournament.' }
    }

    // ── 1. Fetch tournament entry fee ──────────────────────────────────────────
    const { data: tournament, error: tournErr } = await supabase
        .from('tournaments')
        .select('entry_fee, max_teams')
        .eq('id', tournamentId)
        .single()

    if (tournErr || !tournament) {
        return { error: 'Tournament not found.' }
    }

    const entryFee = Number(tournament.entry_fee ?? 0)

    // ── 2. Check max_teams cap ─────────────────────────────────────────────────
    const { count: regCount } = await client
        .from('tournament_registrations')
        .select('*', { count: 'exact', head: true })
        .eq('tournament_id', tournamentId)

    if ((regCount ?? 0) >= (tournament.max_teams ?? 25)) {
        return { error: 'This tournament is full. No slots remaining.' }
    }

    // ── 3. Wallet balance check (only if entry fee > 0) ────────────────────────
    if (entryFee > 0) {
        const { data: deposits } = await supabase
            .from('wallet_transactions')
            .select('amount')
            .eq('user_id', user.id)
            .eq('type', 'deposit')
            .eq('status', 'completed')

        const { data: withdrawals } = await supabase
            .from('wallet_transactions')
            .select('amount')
            .eq('user_id', user.id)
            .eq('type', 'withdrawal')
            .in('status', ['pending', 'processing', 'completed', 'approved'])

        const totalDeposits = deposits?.reduce((s, t) => s + Number(t.amount), 0) ?? 0
        const totalWithdrawals = withdrawals?.reduce((s, t) => s + Number(t.amount), 0) ?? 0
        const balance = totalDeposits - totalWithdrawals

        if (balance < entryFee) {
            return { error: `Insufficient balance. Your balance: ₹${balance}, Entry fee: ₹${entryFee}. Please add funds to your wallet.` }
        }

        // ── 4. Deduct wallet (insert completed withdrawal transaction) ──────────
        const { data: deduction, error: deductErr } = await client
            .from('wallet_transactions')
            .insert({
                user_id: user.id,
                type: 'withdrawal',
                amount: entryFee,
                status: 'completed',
                notes: `Tournament entry fee for registration in tournament ${tournamentId}`
            })
            .select('id')
            .single()

        if (deductErr || !deduction) {
            return { error: 'Failed to deduct entry fee. Please try again.' }
        }

        // ── 5. Insert registration — rollback deduction if it fails ────────────
        const { error: regErr } = await client.from('tournament_registrations').insert({
            tournament_id: tournamentId,
            team_id: resolvedTeamId,
            leader_name: leaderName,
            leader_uid: leaderUid,
            player_uids: playerUids,
            status: 'pending'
        })

        if (regErr) {
            // Rollback: delete the deduction we just inserted
            await client.from('wallet_transactions').delete().eq('id', deduction.id)
            return { error: regErr.message }
        }
    } else {
        // Free tournament — just register directly
        const { error: regErr } = await client.from('tournament_registrations').insert({
            tournament_id: tournamentId,
            team_id: resolvedTeamId,
            leader_name: leaderName,
            leader_uid: leaderUid,
            player_uids: playerUids,
            status: 'pending'
        })

        if (regErr) {
            return { error: regErr.message }
        }
    }

    revalidatePath(`/tournaments/${tournamentId}`)
    revalidatePath('/wallet')
    revalidatePath('/', 'layout')
    return { success: true, entryFee }
}

export async function getUserRegistrations() {
    const user = await requireAuth()
    const supabase = createAdminClient() || await createClient()
    
    // 1. Get all teams the user belongs to
    const { data: userTeams } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', user.id)

    if (!userTeams || userTeams.length === 0) {
        return { data: [] }
    }

    const teamIds = userTeams.map(t => t.team_id)

    // 2. Fetch registrations for those teams
    const { data: regData, error } = await supabase
        .from('tournament_registrations')
        .select(`
            id,
            created_at,
            tournaments (
                id,
                title,
                game,
                start_time,
                prize_pool,
                status
            ),
            teams (
                name
            )
        `)
        .in('team_id', teamIds)
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching user registrations:', error)
        return { error: error.message }
    }

    return { data: regData || [] }
}
