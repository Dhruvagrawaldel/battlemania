export type Profile = {
    id: string
    username: string
    avatar_url: string | null
    role: 'admin' | 'captain' | 'player'
}

export type Team = {
    id: string
    name: string
    captain_id: string
    logo_url: string | null
    created_at: string
}

export type Tournament = {
    id: string
    title: string
    description: string | null
    start_time: string
    status: 'draft' | 'upcoming' | 'ongoing' | 'completed'
    max_teams: number
    format: 'knockout' | 'round-robin'
    game: string
    prize_pool: number
    entry_fee: number
    solo_fee?: number
    squad_fee?: number
    team_type: 'solo' | 'duo' | 'squad'
    created_at: string
}

export type Match = {
    id: string
    tournament_id: string
    round: number
    team_a_id: string | null
    team_b_id: string | null
    score_a: number
    score_b: number
    winner_id: string | null
    status: 'scheduled' | 'live' | 'completed'
    start_time: string | null
}
