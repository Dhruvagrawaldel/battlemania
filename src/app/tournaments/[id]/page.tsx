import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { registerTeam } from '@/lib/actions'
import { getWalletBalance } from '@/lib/wallet-actions'
import Link from 'next/link'

export const revalidate = 0

export default async function TournamentPage({ params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient()
    const { id } = await params

    const { data: tournament, error } = await supabase
        .from('tournaments')
        .select('*')
        .eq('id', id)
        .single()

    if (error || !tournament) {
        notFound()
    }

    const { data: registrations } = await supabase
        .from('tournament_registrations')
        .select('team_id, teams(name, logo_url)')
        .eq('tournament_id', id)

    const { data: { user } } = await supabase.auth.getUser()

    // Fetch teams captained by user (for dropdown)
    let userTeams: any[] = []
    if (user) {
        const { data } = await supabase
            .from('teams')
            .select('id, name')
            .eq('captain_id', user.id)
        userTeams = data || []
    }

    // Fetch user's actual wallet balance
    const { data: wallet } = await getWalletBalance()
    const walletBalance = wallet?.balance || 0

    const spotsLeft = tournament.max_teams - (registrations?.length || 0)
    const statusColor = tournament.status === 'upcoming'
        ? 'text-green-400 bg-green-400/10 border-green-400/20'
        : tournament.status === 'ongoing'
        ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
        : 'text-gray-400 bg-gray-400/10 border-gray-400/20'

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans">

            {/* Hero Banner */}
            <div className="relative bg-gradient-to-br from-[#1a0a00] via-[#0d0d0d] to-[#0a0a0a] border-b border-[#2a2a2a]">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_#ff572220,_transparent_60%)]" />
                <div className="relative max-w-6xl mx-auto px-6 py-12">
                    <div className="flex flex-col md:flex-row justify-between items-start gap-6">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border ${statusColor}`}>
                                    {tournament.status}
                                </span>
                                <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
                                    {tournament.format?.toUpperCase()} FORMAT
                                </span>
                            </div>
                            <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter text-white mb-3">
                                {tournament.title}
                            </h1>
                            <p className="text-gray-400 max-w-xl text-sm leading-relaxed">
                                {tournament.description}
                            </p>
                        </div>
                        <div className="bg-[#1a1a1a] border border-[#333] rounded-2xl p-6 min-w-[200px] text-center shadow-2xl">
                            <p className="text-4xl font-black text-[#ff5722]">{spotsLeft}</p>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mt-1">Spots Left</p>
                            <div className="w-full bg-[#2a2a2a] rounded-full h-1.5 mt-4">
                                <div
                                    className="bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] h-1.5 rounded-full transition-all"
                                    style={{ width: `${Math.max(5, ((registrations?.length || 0) / tournament.max_teams) * 100)}%` }}
                                />
                            </div>
                            <p className="text-[10px] text-gray-600 font-bold mt-2">
                                {registrations?.length || 0} / {tournament.max_teams} Teams
                            </p>
                        </div>
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
                        {[
                            { label: 'Start Time', value: new Date(tournament.start_time).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) },
                            { label: 'Team Size', value: '4 Players' },
                            { label: 'Entry Fee', value: '₹100 / Player' },
                            { label: 'Total Fee', value: '₹400 / Team' },
                        ].map(stat => (
                            <div key={stat.label} className="bg-white/5 border border-white/10 rounded-xl p-4">
                                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-sm font-black text-white mt-1">{stat.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-6 py-10 grid md:grid-cols-5 gap-8">

                {/* Registration Form */}
                <div className="md:col-span-3">

                    {/* Not logged in */}
                    {tournament.status === 'upcoming' && !user && (
                        <div className="bg-[#131313] border border-[#2a2a2a] rounded-3xl p-8 text-center space-y-4">
                            <div className="w-16 h-16 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl flex items-center justify-center mx-auto text-3xl">🔒</div>
                            <h3 className="text-xl font-black text-white">Login to Register</h3>
                            <p className="text-sm text-gray-400">You need to be logged in to register your team.</p>
                            <Link href="/login" className="inline-block px-8 py-3 bg-[#ff5b22] text-white font-bold rounded-xl text-sm hover:bg-[#e04f1d] transition-colors">
                                Login Now
                            </Link>
                        </div>
                    )}

                    {/* Logged in — show BGMI Team Registration form */}
                    {tournament.status === 'upcoming' && user && (
                        <div className="bg-[#1c1c1c] border border-[#333] rounded-2xl overflow-hidden shadow-2xl">
                            <div className="p-6 md:p-8">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h2 className="text-2xl font-bold text-white tracking-tight">BGMI Team Registration</h2>
                                        <p className="text-sm text-[#aaa] mt-0.5 font-medium">{tournament.game || 'BGMI'}</p>
                                    </div>
                                    <Link href="/tournaments" className="px-4 py-1.5 rounded-lg border border-[#444] text-sm font-semibold text-white hover:bg-white/5 transition-colors">
                                        Close
                                    </Link>
                                </div>

                                {/* Entry Fee / Wallet Balance summary */}
                                <div className="bg-[#111] border border-[#333] rounded-xl p-5 mb-6 space-y-3">
                                    <div className="flex justify-between items-center text-[15px]">
                                        <span className="text-[#aaa] font-medium">Entry Fee</span>
                                        <span className="text-white font-bold tracking-wide">₹{tournament.entry_fee || 200}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-[15px]">
                                        <span className="text-[#aaa] font-medium">Wallet Balance</span>
                                        <span className={`font-bold tracking-wide ${walletBalance < (tournament.entry_fee || 200) ? 'text-[#ff5252]' : 'text-white'}`}>
                                            ₹{walletBalance}
                                        </span>
                                    </div>
                                    {walletBalance < (tournament.entry_fee || 200) && (
                                        <div className="text-xs text-[#ff5252] pt-2 border-t border-[#333]">
                                            Insufficient balance. <Link href="/wallet" className="underline hover:text-white transition-colors">Add funds here</Link>
                                        </div>
                                    )}
                                </div>

                                <form action={async (formData) => {
                                    'use server'
                                    const teamName   = formData.get('team_name')   as string
                                    const teamId     = formData.get('team_id')     as string
                                    const leaderUid  = formData.get('leader_uid')  as string
                                    const playerUids = formData.get('player_uids') as string

                                    const result = await registerTeam(id, teamId || null, teamName || null, undefined, leaderUid, playerUids)
                                    if (result?.error) {
                                        throw new Error(result.error)
                                    }
                                    redirect(`/tournaments/${id}?registered=1`)
                                }}>
                                    <div className="space-y-6">

                                        {/* Team Name + Leader ID row */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                            {/* Team Name */}
                                            <div className="space-y-2">
                                                <label className="text-[13px] font-bold text-white tracking-wide">Team Name *</label>
                                                {userTeams.length > 0 ? (
                                                    <>
                                                        <select
                                                            name="team_id"
                                                            className="w-full h-11 rounded-lg border border-[#444] bg-[#111] px-4 text-white text-sm focus:outline-none focus:border-[#ff5b22] focus:ring-1 focus:ring-[#ff5b22] transition-colors appearance-none"
                                                        >
                                                            {userTeams.map(team => (
                                                                <option key={team.id} value={team.id}>{team.name}</option>
                                                            ))}
                                                        </select>
                                                        <input type="hidden" name="team_name" value="" />
                                                    </>
                                                ) : (
                                                    <>
                                                        <input
                                                            type="text"
                                                            name="team_name"
                                                            required
                                                            placeholder="Enter team name"
                                                            className="w-full h-11 rounded-lg border border-[#444] bg-[#111] px-4 text-white text-sm focus:outline-none focus:border-[#ff5b22] focus:ring-1 focus:ring-[#ff5b22] transition-colors placeholder:text-[#555]"
                                                        />
                                                        <input type="hidden" name="team_id" value="" />
                                                    </>
                                                )}
                                            </div>

                                            {/* Team Leader In-Game ID */}
                                            <div className="space-y-2">
                                                <label className="text-[13px] font-bold text-white tracking-wide">Team Leader In-Game ID *</label>
                                                <input
                                                    type="text"
                                                    name="leader_uid"
                                                    required
                                                    placeholder="Leader BGMI ID"
                                                    className="w-full h-11 rounded-lg border border-[#444] bg-[#111] px-4 text-white text-sm font-mono focus:outline-none focus:border-[#ff5b22] focus:ring-1 focus:ring-[#ff5b22] transition-colors placeholder:text-[#555] placeholder:font-sans"
                                                />
                                            </div>
                                        </div>

                                        {/* Team Member In-Game IDs */}
                                        <div className="space-y-2">
                                            <label className="text-[13px] font-bold text-white tracking-wide">Team Member In-Game IDs *</label>
                                            <textarea
                                                name="player_uids"
                                                required
                                                rows={5}
                                                placeholder="Enter all team member BGMI IDs (one per line)"
                                                className="w-full rounded-lg border border-[#444] bg-[#111] p-4 text-white text-sm focus:outline-none focus:border-[#ff5b22] focus:ring-1 focus:ring-[#ff5b22] transition-colors placeholder:text-[#555] resize-y font-mono placeholder:font-sans"
                                            ></textarea>
                                            <p className="text-[#666] text-[12px] font-medium">Include all members except the team leader.</p>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex justify-end gap-3 pt-4 border-t border-[#2a2a2a]">
                                            <Link href="/tournaments" className="px-6 py-3 rounded-xl border border-[#444] bg-transparent text-white text-sm font-bold hover:bg-white/5 transition-colors">
                                                Cancel
                                            </Link>
                                            <button
                                                type="submit"
                                                disabled={walletBalance < (tournament.entry_fee || 200)}
                                                className="px-7 py-3 rounded-xl bg-[#ff5b22] text-white text-sm font-bold hover:bg-[#e04f1d] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                Submit Registration
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* Registration closed */}
                    {tournament.status !== 'upcoming' && (
                        <div className="bg-[#131313] border border-[#222] rounded-3xl p-8 text-center text-white">
                            <p className="text-[#888] font-medium">Registration is closed for this tournament.</p>
                        </div>
                    )}
                </div>

                {/* Teams List (Sidebar area) */}
                <div className="md:col-span-2">
                    <div className="bg-[#131313] border border-[#222] rounded-3xl overflow-hidden shadow-xl sticky top-6">
                        <div className="p-5 border-b border-[#222] flex items-center justify-between">
                            <h2 className="text-md font-bold text-white tracking-wide">Registered Teams</h2>
                            <span className="text-xs font-bold text-[#ff5b22] bg-[#ff5b22]/10 border border-[#ff5b22]/20 rounded-full px-3 py-1">
                                {registrations?.length || 0}
                            </span>
                        </div>
                        <ul className="divide-y divide-[#222] max-h-[500px] overflow-y-auto">
                            {registrations?.map((reg: any, idx: number) => (
                                <li key={reg.team_id} className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors">
                                    <span className="text-xs font-black text-[#555] w-5 text-right">{idx + 1}</span>
                                    <div className="w-10 h-10 rounded-xl bg-[#222] flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-lg overflow-hidden">
                                        {reg.teams?.logo_url
                                            ? <img src={reg.teams.logo_url} className="w-full h-full object-cover" alt="" />
                                            : reg.teams?.name?.substring(0, 2).toUpperCase()
                                        }
                                    </div>
                                    <span className="font-bold text-sm text-[#eee]">{reg.teams?.name}</span>
                                </li>
                            ))}
                            {(!registrations || registrations.length === 0) && (
                                <li className="p-8 text-center">
                                    <p className="text-[#888] text-sm font-medium">No teams registered yet.</p>
                                </li>
                            )}
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bracket Section */}
            {(tournament.status === 'ongoing' || tournament.status === 'completed') && (
                <div className="max-w-6xl mx-auto px-6 pb-10">
                    <div className="bg-[#131313] border border-[#222] rounded-3xl p-10 min-h-[300px] flex items-center justify-center">
                        <div className="text-center">
                            <p className="text-4xl mb-4">🏆</p>
                            <p className="text-[#777] font-bold tracking-widest text-sm">BRACKET VIEW COMING SOON</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
