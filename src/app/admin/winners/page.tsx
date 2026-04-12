import { AdminLayout } from '@/components/admin/admin-layout'
import { createClient } from '@/lib/supabase/server'
import { Trophy, Crown, Medal, Award, Gamepad2, Calendar, Users, Star } from 'lucide-react'

export const revalidate = 30

async function getWinnersLeaderboard() {
    const supabase = await createClient()

    // Fetch completed matches with winner info
    const { data: matches, error } = await supabase
        .from('matches')
        .select(`
            id,
            round,
            score_a,
            score_b,
            start_time,
            winner_id,
            team_a:teams!matches_team_a_id_fkey(id, name, logo_url),
            team_b:teams!matches_team_b_id_fkey(id, name, logo_url),
            winner:teams!matches_winner_id_fkey(id, name, logo_url),
            tournament:tournaments!matches_tournament_id_fkey(id, title, status)
        `)
        .eq('status', 'completed')
        .not('winner_id', 'is', null)
        .order('start_time', { ascending: false })
        .limit(100)

    if (error) {
        console.error('Error fetching matches:', error.message)
        return { recentWins: [], leaderboard: [], stats: { totalMatches: 0, totalTeams: 0, completedTournaments: 0 } }
    }

    // Build team win-count leaderboard
    const teamMap: Record<string, { id: string; name: string; logo_url: string | null; wins: number; losses: number; matches: number }> = {}

    for (const match of (matches as any) || []) {
        // Handle Supabase returning arrays for joined relations
        const teamA = Array.isArray(match.team_a) ? match.team_a[0] : match.team_a
        const teamB = Array.isArray(match.team_b) ? match.team_b[0] : match.team_b
        const winnerObj = Array.isArray(match.winner) ? match.winner[0] : match.winner

        const winnerId = match.winner_id
        const loserId = teamA?.id === winnerId ? teamB?.id : teamA?.id
        
        const winnerTeam = winnerObj
        const loserTeam = teamA?.id === winnerId ? teamB : teamA

        if (winnerTeam && winnerId) {
            if (!teamMap[winnerId]) {
                teamMap[winnerId] = { id: winnerId, name: winnerTeam.name, logo_url: winnerTeam.logo_url, wins: 0, losses: 0, matches: 0 }
            }
            teamMap[winnerId].wins++
            teamMap[winnerId].matches++
        }

        if (loserTeam && loserId) {
            if (!teamMap[loserId]) {
                teamMap[loserId] = { id: loserId, name: loserTeam.name, logo_url: loserTeam.logo_url, wins: 0, losses: 0, matches: 0 }
            }
            teamMap[loserId].losses++
            teamMap[loserId].matches++
        }
    }

    const leaderboard = Object.values(teamMap)
        .sort((a, b) => b.wins - a.wins || a.losses - b.losses)
        .map((t, i) => ({ ...t, rank: i + 1, winRate: t.matches > 0 ? Math.round((t.wins / t.matches) * 100) : 0 }))

    // Completed tournaments count
    const { count: completedTournaments } = await supabase
        .from('tournaments')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed')

    return {
        recentWins: (matches || []).slice(0, 10),
        leaderboard: leaderboard.slice(0, 20),
        stats: {
            totalMatches: matches?.length || 0,
            totalTeams: Object.keys(teamMap).length,
            completedTournaments: completedTournaments || 0,
            topTeam: leaderboard[0]?.name || '—',
        }
    }
}

function getRankIcon(rank: number) {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-300" />
    if (rank === 3) return <Award className="w-5 h-5 text-orange-400" />
    return <span className="text-gray-500 font-black text-sm">#{rank}</span>
}

function getRankGradient(rank: number) {
    if (rank === 1) return 'from-yellow-500/20 to-yellow-600/10 border-yellow-500/30'
    if (rank === 2) return 'from-gray-400/20 to-gray-500/10 border-gray-400/30'
    if (rank === 3) return 'from-orange-500/20 to-orange-600/10 border-orange-500/30'
    return 'from-[#1a1a1a] to-[#1a1a1a] border-[#2a2a2a]'
}

export default async function LastWinnersPage() {
    const { recentWins, leaderboard, stats } = await getWinnersLeaderboard()

    return (
        <AdminLayout>
            <div className="space-y-6">

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg shadow-yellow-500/20">
                            <Trophy className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-white">Last Winners</h1>
                            <p className="text-gray-400 text-sm mt-0.5">Match history & team leaderboard</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                        <Star className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm font-bold text-yellow-400">Hall of Fame</span>
                    </div>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: 'Matches Played', value: stats.totalMatches, icon: Gamepad2, color: 'from-blue-500/10 to-blue-600/10 border-blue-500/20', iconColor: 'text-blue-400', bg: 'bg-blue-500/20' },
                        { label: 'Teams Ranked', value: stats.totalTeams, icon: Users, color: 'from-purple-500/10 to-purple-600/10 border-purple-500/20', iconColor: 'text-purple-400', bg: 'bg-purple-500/20' },
                        { label: 'Tournaments Done', value: stats.completedTournaments, icon: Calendar, color: 'from-green-500/10 to-green-600/10 border-green-500/20', iconColor: 'text-green-400', bg: 'bg-green-500/20' },
                        { label: 'Top Team', value: stats.topTeam, icon: Crown, color: 'from-yellow-500/10 to-yellow-600/10 border-yellow-500/20', iconColor: 'text-yellow-400', bg: 'bg-yellow-500/20' },
                    ].map((s) => (
                        <div key={s.label} className={`bg-gradient-to-br ${s.color} border rounded-xl p-4`}>
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-lg ${s.bg} flex items-center justify-center`}>
                                    <s.icon className={`w-5 h-5 ${s.iconColor}`} />
                                </div>
                                <div>
                                    <p className="text-xl font-black text-white truncate">{s.value}</p>
                                    <p className="text-xs text-gray-400">{s.label}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="grid lg:grid-cols-5 gap-6">

                    {/* 🏆 Team Leaderboard — Left (wider) */}
                    <div className="lg:col-span-3 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center">
                                    <Trophy className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-black text-white">Team Leaderboard</h2>
                                    <p className="text-xs text-gray-400">Ranked by total wins</p>
                                </div>
                            </div>
                            <span className="text-xs font-bold text-gray-500 bg-[#2a2a2a] px-3 py-1 rounded-full">
                                {leaderboard.length} teams
                            </span>
                        </div>

                        {leaderboard.length === 0 ? (
                            <div className="p-16 text-center">
                                <Trophy className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                                <p className="text-gray-400 font-bold">No completed matches yet</p>
                                <p className="text-sm text-gray-600 mt-1">Winners will appear here after matches complete</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-[#2a2a2a]">
                                {leaderboard.map((team) => (
                                    <div
                                        key={team.id}
                                        className={`flex items-center gap-4 px-6 py-4 bg-gradient-to-r ${getRankGradient(team.rank)} border-l-0 border-r-0 border-t-0 hover:bg-white/5 transition-colors`}
                                    >
                                        {/* Rank */}
                                        <div className="w-10 h-10 rounded-lg bg-[#0d0d0d] flex items-center justify-center flex-shrink-0">
                                            {getRankIcon(team.rank)}
                                        </div>

                                        {/* Team Avatar */}
                                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center text-white text-sm font-black flex-shrink-0 overflow-hidden shadow-lg">
                                            {team.logo_url
                                                ? <img src={team.logo_url} className="w-full h-full object-cover" alt="" />
                                                : team.name.substring(0, 2).toUpperCase()
                                            }
                                        </div>

                                        {/* Name */}
                                        <div className="flex-1 min-w-0">
                                            <p className="font-black text-white text-sm truncate">{team.name}</p>
                                            <p className="text-xs text-gray-500">{team.matches} matches played</p>
                                        </div>

                                        {/* Win Rate Bar */}
                                        <div className="hidden md:flex flex-col items-end gap-1 w-24">
                                            <div className="w-full h-1.5 bg-[#2a2a2a] rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full"
                                                    style={{ width: `${team.winRate}%` }}
                                                />
                                            </div>
                                            <span className="text-xs font-bold text-green-400">{team.winRate}% WR</span>
                                        </div>

                                        {/* W / L */}
                                        <div className="flex items-center gap-3 text-sm flex-shrink-0">
                                            <div className="text-center">
                                                <p className="font-black text-green-400">{team.wins}</p>
                                                <p className="text-[10px] text-gray-600">W</p>
                                            </div>
                                            <div className="text-center">
                                                <p className="font-black text-red-400">{team.losses}</p>
                                                <p className="text-[10px] text-gray-600">L</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ⚔️ Recent Match Results — Right (narrower) */}
                    <div className="lg:col-span-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden">
                        <div className="p-6 border-b border-[#2a2a2a] flex items-center gap-3">
                            <div className="w-9 h-9 rounded-lg bg-[#ff5722]/20 flex items-center justify-center">
                                <Gamepad2 className="w-4 h-4 text-[#ff5722]" />
                            </div>
                            <div>
                                <h2 className="text-lg font-black text-white">Recent Results</h2>
                                <p className="text-xs text-gray-400">Last 10 completed matches</p>
                            </div>
                        </div>

                        {recentWins.length === 0 ? (
                            <div className="p-12 text-center">
                                <Gamepad2 className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                                <p className="text-gray-500 text-sm">No results yet</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-[#2a2a2a]">
                                {recentWins.map((match: any) => {
                                    const teamA = Array.isArray(match.team_a) ? match.team_a[0] : match.team_a
                                    const teamB = Array.isArray(match.team_b) ? match.team_b[0] : match.team_b
                                    const winner = Array.isArray(match.winner) ? match.winner[0] : match.winner
                                    const tournament = Array.isArray(match.tournament) ? match.tournament[0] : match.tournament
                                    const isTeamAWinner = winner?.id === teamA?.id

                                    return (
                                        <div key={match.id} className="p-4 hover:bg-white/5 transition-colors">
                                            {/* Tournament tag */}
                                            <p className="text-[10px] font-bold text-[#ff5722] uppercase tracking-widest mb-2 truncate">
                                                {tournament?.title || 'Unknown Tournament'} · Round {match.round}
                                            </p>

                                            {/* Teams vs */}
                                            <div className="flex items-center gap-2">
                                                {/* Team A */}
                                                <div className={`flex-1 text-right ${isTeamAWinner ? 'opacity-100' : 'opacity-40'}`}>
                                                    <p className={`text-sm font-black truncate ${isTeamAWinner ? 'text-white' : 'text-gray-400'}`}>
                                                        {teamA?.name || '—'}
                                                    </p>
                                                    <p className="text-lg font-black text-white">{match.score_a}</p>
                                                </div>

                                                {/* VS divider */}
                                                <div className="flex flex-col items-center flex-shrink-0">
                                                    <span className="text-[10px] font-black text-gray-600">VS</span>
                                                    {isTeamAWinner
                                                        ? <Crown className="w-4 h-4 text-yellow-400 mt-1" />
                                                        : <Crown className="w-4 h-4 text-yellow-400 mt-1 rotate-180 opacity-0" />
                                                    }
                                                </div>

                                                {/* Team B */}
                                                <div className={`flex-1 ${!isTeamAWinner ? 'opacity-100' : 'opacity-40'}`}>
                                                    <p className={`text-sm font-black truncate ${!isTeamAWinner ? 'text-white' : 'text-gray-400'}`}>
                                                        {teamB?.name || '—'}
                                                    </p>
                                                    <p className="text-lg font-black text-white">{match.score_b}</p>
                                                </div>
                                            </div>

                                            {/* Winner badge */}
                                            <div className="mt-2 flex items-center gap-1.5">
                                                <Crown className="w-3 h-3 text-yellow-400 flex-shrink-0" />
                                                <span className="text-xs font-bold text-yellow-400 truncate">{winner?.name}</span>
                                                {match.start_time && (
                                                    <span className="ml-auto text-[10px] text-gray-600 flex-shrink-0">
                                                        {new Date(match.start_time).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}
