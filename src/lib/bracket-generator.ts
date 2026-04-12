import { createClient } from '@/lib/supabase/server'

export async function generateBracket(tournamentId: string) {
    const supabase = await createClient()

    // 1. Fetch Tournament and Teams
    const { data: tournament } = await supabase.from('tournaments')
        .select('*').eq('id', tournamentId).single()

    if (!tournament || tournament.status !== 'upcoming') {
        throw new Error("Invalid tournament")
    }

    const { data: registrations } = await supabase.from('tournament_registrations')
        .select('team_id')
        .eq('tournament_id', tournamentId)
        .eq('status', 'approved') // Assuming we auto-approve for now or filtered

    let teams = registrations?.map(r => r.team_id) || []

    if (teams.length < 2) {
        throw new Error("Not enough teams")
    }

    // Shuffle teams
    teams = teams.sort(() => Math.random() - 0.5)

    // 2. Generate Matches (Single Elimination)
    // Simple logic: Pair adjacent teams. If odd, last one gets bye (or handle power of 2)
    const matches = []

    // Power of 2 filler (Byes) could be added here, but for MVP assuming filled or close to it

    for (let i = 0; i < teams.length; i += 2) {
        if (i + 1 < teams.length) {
            matches.push({
                tournament_id: tournamentId,
                round: 1,
                team_a_id: teams[i],
                team_b_id: teams[i + 1],
                status: 'scheduled',
                start_time: tournament.start_time, // Standard start time
            })
        } else {
            // Odd team out - auto advance? Or just sit and wait.
            // For MVP, we'll just create a match with empty team_b? Or handle differently.
            // Let's assume user fills slots correctly.
        }
    }

    // 3. Insert Matches
    if (matches.length > 0) {
        const { error } = await supabase.from('matches').insert(matches)
        if (error) throw error
    }

    // 4. Update Tournament Status
    await supabase.from('tournaments')
        .update({ status: 'ongoing' })
        .eq('id', tournamentId)

    return { success: true }
}
