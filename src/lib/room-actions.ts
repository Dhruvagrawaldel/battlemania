'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'

// ── Admin: Save room credentials for a tournament ─────────────────────────────
export async function saveRoomCredentials(
    tournamentId: string,
    roomId: string,
    roomPassword: string,
    isPublished: boolean
): Promise<{ success: boolean; error?: string }> {
    await requireAdmin()

    const adminClient = createAdminClient()
    const supabase = adminClient || await createClient()

    const { error } = await supabase
        .from('tournaments')
        .update({
            room_id: roomId.trim() || null,
            room_password: roomPassword.trim() || null,
            is_published: isPublished,
        })
        .eq('id', tournamentId)

    if (error) return { success: false, error: error.message }

    revalidatePath(`/tournaments/${tournamentId}`)
    revalidatePath('/admin/matches')
    return { success: true }
}

// ── User: Get room details only if registered and published ────────────────────
export async function getRoomDetails(tournamentId: string, userId?: string): Promise<{
    roomId: string | null
    roomPassword: string | null
    isPublished: boolean
    isRegistered: boolean
    error?: string
}> {
    const supabase = await createClient()

    let activeUserId = userId
    if (!activeUserId) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return { roomId: null, roomPassword: null, isPublished: false, isRegistered: false, error: 'Not authenticated' }
        }
        activeUserId = user.id
    }

    // ── Check if user is registered in this tournament ────────────────────────
    const adminClient = createAdminClient()
    const client = adminClient || supabase

    console.log(`[RoomDetails] Verifying registration for user: ${activeUserId}`)

    // 1. Fetch captained teams, member teams, and tournament details in parallel
    const [captainTeamsRes, memberTeamsRes, tournamentRes] = await Promise.all([
        client
            .from('teams')
            .select('id')
            .eq('captain_id', activeUserId),
        client
            .from('team_members')
            .select('team_id')
            .eq('user_id', activeUserId),
        client
            .from('tournaments')
            .select('room_id, room_password, is_published')
            .eq('id', tournamentId)
            .single()
    ])

    const captainTeams = captainTeamsRes.data
    const memberTeams = memberTeamsRes.data
    const tournament = tournamentRes.data

    const teamIds = [
        ...(captainTeams?.map(t => t.id) || []),
        ...(memberTeams?.map(t => t.team_id) || [])
    ]
    const uniqueTeamIds = Array.from(new Set(teamIds))

    let isRegistered = false
    if (uniqueTeamIds.length > 0) {
        const { data: regs, error: regErr } = await client
            .from('tournament_registrations')
            .select('team_id')
            .eq('tournament_id', tournamentId)
            .in('team_id', uniqueTeamIds)
            .limit(1)

        if (regErr) {
            console.error('[RoomDetails] Registration check error:', JSON.stringify(regErr, null, 2))
        }
        isRegistered = !!(regs && regs.length > 0)
    }

    console.log(`[RoomDetails] Result: isRegistered=${isRegistered} for User=${activeUserId} Tournament=${tournamentId}`)

    const isPublished = tournament?.is_published ?? false

    if (!isRegistered || !isPublished) {
        return {
            roomId: null,
            roomPassword: null,
            isPublished,
            isRegistered,
        }
    }

    return {
        roomId: tournament?.room_id ?? null,
        roomPassword: tournament?.room_password ?? null,
        isPublished,
        isRegistered,
    }
}

// ── Admin: Get all tournaments with room credential status ────────────────────
export async function getTournamentsForRoomManagement(): Promise<{
    id: string
    title: string
    game: string
    status: string
    start_time: string
    room_id: string | null
    room_password: string | null
    is_published: boolean
}[]> {
    await requireAdmin()

    const adminClient = createAdminClient()
    const supabase = adminClient || await createClient()

    const { data, error } = await supabase
        .from('tournaments')
        .select('id, title, game, status, start_time, room_id, room_password, is_published')
        .order('start_time', { ascending: false })

    if (error || !data) return []
    return data as any[]
}
