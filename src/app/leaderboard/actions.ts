'use server'

import { createClient } from '@/lib/supabase/server'

export interface LeaderboardEntry {
  rank: number
  teamId: string
  name: string
  game: string
  prize: number
  wins: number
  matches: number
  initials: string
}

export async function getLeaderboardData(): Promise<LeaderboardEntry[]> {
  const supabase = await createClient()

  // 1. Fetch match results
  const { data: results, error: resultsError } = await supabase
    .from('match_results')
    .select('team_id, tournament_id, position, prize')

  if (resultsError || !results || results.length === 0) {
    if (resultsError) console.error('Leaderboard Fetch Error (match_results):', resultsError.message)
    return []
  }

  // 2. Aggregate data per team
  // Map of team_id -> aggregate stats
  const teamStats = new Map<string, {
    totalPrize: number
    wins: number
    matches: number
    games: Set<string>
  }>()

  // We need to know the game of each tournament. First collect unique tournament IDs.
  const tournamentIds = [...new Set(results.map(r => r.tournament_id))]
  
  // 3. Fetch tournament metadata for "game" labels
  const { data: tournaments } = await supabase
    .from('tournaments')
    .select('id, game')
    .in('id', tournamentIds)

  const tournamentGameMap = new Map<string, string>(
    (tournaments || []).map(t => [t.id, t.game || 'Unknown'])
  )

  // Perform aggregation
  results.forEach(row => {
    const tId = row.team_id
    if (!teamStats.has(tId)) {
      teamStats.set(tId, { totalPrize: 0, wins: 0, matches: 0, games: new Set() })
    }
    
    const stats = teamStats.get(tId)!
    stats.totalPrize += Number(row.prize || 0)
    stats.matches += 1
    if (row.position === 1) stats.wins += 1
    
    const gameName = tournamentGameMap.get(row.tournament_id)
    if (gameName) stats.games.add(gameName)
  })

  const teamIds = Array.from(teamStats.keys())

  // 4. Fetch team metadata (names, logos)
  const { data: teams } = await supabase
    .from('teams')
    .select('id, name')
    .in('id', teamIds)

  const teamNameMap = new Map<string, string>(
    (teams || []).map(t => [t.id, t.name || 'Unknown Team'])
  )

  // 5. Construct final array
  const entries: Omit<LeaderboardEntry, 'rank'>[] = Array.from(teamStats.entries()).map(([teamId, stats]) => {
    const rawName = teamNameMap.get(teamId) || 'Unknown Team'
    // fallback initials: first two characters
    const initials = rawName.substring(0, 2).toUpperCase()
    // Game is a comma separated list of all games they participated in
    const gameLabel = stats.games.size > 0 ? Array.from(stats.games).join(', ') : 'Various'

    return {
      teamId,
      name: rawName,
      game: gameLabel,
      prize: stats.totalPrize,
      wins: stats.wins,
      matches: stats.matches,
      initials
    }
  })

  // 6. Sort & assign ranks
  // Sort by Earnings descending, then Wins descending
  entries.sort((a, b) => {
    if (b.prize !== a.prize) return b.prize - a.prize
    return b.wins - a.wins
  })

  return entries.map((entry, index) => ({
    ...entry,
    rank: index + 1
  }))
}
