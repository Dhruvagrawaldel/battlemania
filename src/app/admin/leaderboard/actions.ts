'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'

export async function addMatchResult(data: {
    tournament_id: string
    team_id: string
    position: number
    prize: number
}) {
    await requireAdmin()

    const adminClient = createAdminClient()
    const supabase = adminClient || await createClient()

    const { error } = await supabase
        .from('match_results')
        .insert({
            tournament_id: data.tournament_id,
            team_id: data.team_id,
            position: data.position,
            prize: data.prize
        })

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/leaderboard')
    revalidatePath('/admin/leaderboard')
    return { success: true }
}

export async function deleteMatchResult(tournamentId: string, teamId: string) {
    await requireAdmin()

    const adminClient = createAdminClient()
    const supabase = adminClient || await createClient()

    const { error } = await supabase
        .from('match_results')
        .delete()
        .eq('tournament_id', tournamentId)
        .eq('team_id', teamId)

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/leaderboard')
    revalidatePath('/admin/leaderboard')
    return { success: true }
}

export async function getAdminLeaderboardData() {
    await requireAdmin()
    
    const adminClient = createAdminClient()
    const supabase = adminClient || await createClient()

    const { data, error } = await supabase
        .from('match_results')
        .select(`
            *,
            team:teams(name),
            tournament:tournaments(title)
        `)
        .order('prize', { ascending: false })

    if (error) return []
    return data || []
}
