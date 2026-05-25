import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { registerTeam } from '@/lib/actions'
import { getWalletBalance } from '@/lib/wallet-actions'
import Link from 'next/link'
import { DynamicPlayerInputs } from '@/components/dynamic-player-inputs'
import { getRoomDetails } from '@/lib/room-actions'
import { MatchRoomDetails } from '@/components/room-details'

export const revalidate = 0

export default async function TournamentPage({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ registered?: string, error?: string, fee?: string }> }) {
    const supabase = await createClient()
    const { id } = await params
    const { registered, error: regError, fee } = await searchParams

    // Fetch initial tournament data, registrations, and user in parallel
    const [tournamentRes, registrationsRes, userRes] = await Promise.all([
        supabase
            .from('tournaments')
            .select('*')
            .eq('id', id)
            .single(),
        supabase
            .from('tournament_registrations')
            .select('team_id, teams(name, logo_url)')
            .eq('tournament_id', id),
        supabase.auth.getUser()
    ])

    const { data: tournament, error } = tournamentRes
    if (error || !tournament) {
        notFound()
    }

    const { data: registrations } = registrationsRes
    const user = userRes.data?.user

    // Fetch user teams, wallet balance, and room details in parallel (only if logged in)
    let userTeams: any[] = []
    let walletBalance = 0
    let roomInfo: {
        roomId: string | null
        roomPassword: string | null
        isPublished: boolean
        isRegistered: boolean
    } = { roomId: null, roomPassword: null, isPublished: false, isRegistered: false }

    if (user) {
        const [teamsRes, walletRes, roomRes] = await Promise.all([
            supabase
                .from('teams')
                .select('id, name')
                .eq('captain_id', user.id),
            getWalletBalance(user.id),
            getRoomDetails(id, user.id)
        ])
        userTeams = teamsRes.data || []
        walletBalance = walletRes.data?.balance || 0
        roomInfo = roomRes
    }

    const spotsLeft = tournament.max_teams - (registrations?.length || 0)
    const statusColor = tournament.status === 'upcoming'
        ? 'text-green-400 bg-green-400/10 border-green-400/20'
        : tournament.status === 'ongoing'
        ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20'
        : 'text-gray-400 bg-gray-400/10 border-gray-400/20'

    // Fee Calculation Variables
    const teamSize = tournament.team_type === 'solo' ? 1 : tournament.team_type === 'duo' ? 2 : 4
    const teamFee = tournament.entry_fee ?? 0
    const perPlayerFee = teamFee > 0 ? Math.floor(teamFee / teamSize) : 0

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans">

            {/* Hero Banner with YouTube Video Background */}
            <div className="relative border-b border-[#2a2a2a] overflow-hidden" style={{ minHeight: '340px' }}>
                
                {/* YouTube Video Background — game-specific */}
                {(() => {
                    const game = (tournament.game || '').toLowerCase()
                    const title = (tournament.title || '').toLowerCase()
                    
                    const isBGMI = game.includes('bgmi') || game.includes('pubg') || title.includes('bgmi') || title.includes('pubg') || title.includes('tdm')
                    const isFreeFire = game.includes('free fire') || game.includes('freefire') || title.includes('free fire') || title.includes('freefire')

                    const videoId = isBGMI ? 'E3pJV16STvo' : isFreeFire ? 'b0GJqa4oQZ8' : null

                    return videoId ? (
                        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none" style={{ zIndex: 0 }}>
                            <iframe
                                src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&loop=1&playlist=${videoId}&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&vq=hd720`}
                                title="Tournament Background"
                                allow="autoplay; encrypted-media"
                                className="absolute"
                                style={{
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    width: '110vw',
                                    height: '110vh',
                                    minWidth: '100%',
                                    minHeight: '100%',
                                    border: 'none',
                                    pointerEvents: 'none',
                                }}
                            />
                        </div>
                    ) : (
                        <div className="absolute inset-0 bg-gradient-to-br from-[#1a0a00] via-[#0d0d0d] to-[#0a0a0a]" style={{ zIndex: 0 }} />
                    )
                })()}

                {/* Dark Overlay */}
                <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.40) 0%, rgba(0,0,0,0.50) 100%)', zIndex: 1 }} />
                {/* Orange Glow Accent */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_#ff572230,_transparent_60%)]" style={{ zIndex: 2 }} />


                {/* Content */}
                <div className="relative max-w-6xl mx-auto px-6 py-12" style={{ zIndex: 3 }}>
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
                        <div className="bg-[#1a1a1a]/80 backdrop-blur border border-[#333] rounded-2xl p-6 min-w-[200px] text-center shadow-2xl">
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
                            { 
                                label: 'Start Time', 
                                value: tournament.start_time 
                                    ? new Date(tournament.start_time).toLocaleString('en-IN', { 
                                        day: '2-digit', 
                                        month: 'short', 
                                        year: 'numeric', 
                                        hour: '2-digit', 
                                        minute: '2-digit',
                                        hour12: true 
                                      }) 
                                    : 'TBD' 
                            },
                            { 
                                label: 'Team Size', 
                                value: tournament.team_type 
                                    ? `${tournament.team_type === 'solo' ? '1 Player' : tournament.team_type === 'duo' ? '2 Players' : '4 Players'} (${tournament.team_type.toUpperCase()})` 
                                    : '4 Players (SQUAD)' 
                            },
                            { 
                                label: 'Entry Fee', 
                                value: perPlayerFee > 0 
                                    ? `₹${perPlayerFee} / Player` 
                                    : 'Free Entry' 
                            },
                            { 
                                label: 'Total Fee', 
                                value: teamFee > 0 
                                    ? `₹${teamFee} / Team` 
                                    : 'Free' 
                            },
                        ].map(stat => (
                            <div key={stat.label} className="bg-white/5 backdrop-blur border border-white/10 rounded-xl p-4">
                                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-sm font-black text-white mt-1">{stat.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>


            <div className="max-w-6xl mx-auto px-6 py-10">
                {/* Secure Room Details Box (Visible conditionally inside the component) */}
                <MatchRoomDetails 
                    roomId={roomInfo.roomId}
                    roomPassword={roomInfo.roomPassword}
                    isPublished={roomInfo.isPublished}
                    isRegistered={roomInfo.isRegistered}
                />

                <div className="grid md:grid-cols-5 gap-8 mt-4">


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

                    {/* Logged in — show Registration form */}
                    {tournament.status === 'upcoming' && user && (
                        <div className="relative rounded-3xl border border-white/10 bg-[#111]/80 backdrop-blur-xl shadow-[0_0_50px_rgba(255,107,0,0.05)] overflow-hidden ring-1 ring-white/5">
                            {/* Accent Glow */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-[#ff5b22] opacity-[0.05] blur-[80px] pointer-events-none" />
                            
                            <div className="p-6 md:p-8 relative z-10">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-8">
                                    <div>
                                        <h2 className="text-3xl font-black text-white tracking-tight">Team Registration</h2>
                                        <p className="text-sm text-[#888] font-medium flex items-center gap-2 mt-1">
                                            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                            {tournament.game || 'BGMI'} Official Tournament
                                        </p>
                                    </div>
                                    <Link href="/tournaments" className="px-4 py-2 rounded-xl border border-white/10 bg-white/5 text-sm font-bold text-gray-300 hover:bg-white/10 hover:text-white transition-all">
                                        Cancel
                                    </Link>
                                </div>

                                {/* Trust & Finance Summary */}
                                <div className="grid md:grid-cols-2 gap-4 mb-8">
                                    <div className="bg-black/50 border border-white/5 rounded-2xl p-5 shadow-inner">
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1">Entry Fee</p>
                                        <div className="flex items-end gap-2">
                                            <span className="text-2xl font-black text-white">₹{teamFee}</span>
                                            <span className="text-xs text-gray-400 mb-1 font-medium">/ team</span>
                                        </div>
                                    </div>
                                    
                                    <div className={`border rounded-2xl p-5 relative overflow-hidden ${walletBalance < teamFee ? 'bg-red-500/5 border-red-500/20' : 'bg-green-500/5 border-green-500/20'}`}>
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                                                    Wallet Balance
                                                    <span className="bg-green-500/20 text-green-400 text-[10px] px-1.5 py-0.5 rounded-[4px]">VERIFIED</span>
                                                </p>
                                                <span className={`text-2xl font-black tracking-wide ${walletBalance < teamFee ? 'text-red-400' : 'text-green-400'}`}>
                                                    ₹{walletBalance}
                                                </span>
                                            </div>
                                            <div className="w-10 h-10 rounded-full bg-black/20 flex items-center justify-center">
                                                <svg className={`w-5 h-5 ${walletBalance < teamFee ? 'text-red-400' : 'text-green-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
                                            </div>
                                        </div>
                                        
                                        {walletBalance < teamFee && (
                                            <div className="mt-3 text-xs text-red-400 font-medium flex items-center gap-1.5 border-t border-red-500/20 pt-3">
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                                Insufficient balance. <Link href="/wallet" className="underline hover:text-white transition-colors ml-1">Add funds here</Link>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <form action={async (formData) => {
                                    'use server'
                                    const teamName   = formData.get('team_name')   as string
                                    const teamId     = formData.get('team_id')     as string
                                    const leaderUid  = formData.get('leader_uid')  as string
                                    const playerUids = formData.get('player_uids') as string

                                    const result = await registerTeam(id, teamId || null, teamName || null, undefined, leaderUid, playerUids)
                                    if (result?.error) {
                                        redirect(`/tournaments/${id}?error=${encodeURIComponent(result.error)}`)
                                    }
                                    const fee = (result as any)?.entryFee ?? 0
                                    redirect(`/tournaments/${id}?registered=1&fee=${fee}`)
                                }}>
                                    <div className="space-y-6">

                                        {/* Error Banner */}
                                        {regError && (
                                            <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/30 rounded-2xl px-5 py-4">
                                                <svg className="w-5 h-5 text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                                <p className="text-sm font-bold text-red-400">{regError}</p>
                                            </div>
                                        )}

                                        {/* Success Banner */}
                                        {registered === '1' && (
                                            <div className="flex flex-col gap-1 bg-green-500/10 border border-green-500/30 rounded-2xl px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <svg className="w-5 h-5 text-green-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                                                    <p className="text-sm font-black text-green-400">Team Registered Successfully! 🎉</p>
                                                </div>
                                                {fee && Number(fee) > 0 && (
                                                    <p className="text-xs text-green-500 ml-8">₹{fee} has been deducted from your wallet.</p>
                                                )}
                                            </div>
                                        )}

                                        {/* Chrome Autofill Trap */}
                                        <div style={{ display: 'none' }} aria-hidden="true">
                                            <input type="text" name="prevent_autofill_email" id="prevent_autofill_email" />
                                            <input type="password" name="prevent_autofill_pwd" id="prevent_autofill_pwd" />
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {/* Team Name */}
                                            <div className="space-y-2">
                                                <label className="text-[13px] font-bold text-gray-300 tracking-wide">Team Name *</label>
                                                {userTeams.length > 0 ? (
                                                    <>
                                                        <select
                                                            name="team_id"
                                                            className="w-full h-12 rounded-xl border border-white/10 bg-black/40 px-4 text-white text-sm focus:outline-none focus:border-[#ff5b22] focus:ring-1 focus:ring-[#ff5b22] focus:bg-white/5 transition-all duration-300 appearance-none"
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
                                                            autoComplete="new-password"
                                                            data-lpignore="true"
                                                            spellCheck="false"
                                                            placeholder="Enter team name"
                                                            className="w-full h-12 rounded-xl border border-white/10 bg-black/40 px-4 text-white text-sm focus:outline-none focus:border-[#ff5b22] focus:ring-1 focus:ring-[#ff5b22] focus:bg-white/5 transition-all duration-300 placeholder:text-[#555]"
                                                        />
                                                        <input type="hidden" name="team_id" value="" />
                                                    </>
                                                )}
                                            </div>

                                            {/* Team Leader In-Game ID */}
                                            <div className="space-y-2">
                                                <label className="text-[13px] font-bold text-gray-300 tracking-wide">Team Leader In-Game ID *</label>
                                                <input
                                                    type="text"
                                                    name="leader_uid"
                                                    required
                                                    autoComplete="new-password"
                                                    data-lpignore="true"
                                                    spellCheck="false"
                                                    placeholder="LEADER GAME UID"
                                                    className="w-full h-12 rounded-xl border border-white/10 bg-black/40 px-4 text-white text-sm font-mono focus:outline-none focus:border-[#ff5b22] focus:ring-1 focus:ring-[#ff5b22] focus:bg-white/5 transition-all duration-300 placeholder:text-[#555] placeholder:font-sans"
                                                />
                                            </div>
                                        </div>

                                        {/* Team Member In-Game IDs */}
                                        <div className="space-y-2">
                                            <label className="text-[13px] font-bold text-gray-300 tracking-wide">Team Member In-Game IDs *</label>
                                            <DynamicPlayerInputs maxPlayers={3} minPlayers={1} />
                                        </div>

                                        {/* Actions */}
                                        <div className="flex justify-end pt-6 border-t border-white/5 mt-8">
                                            <button
                                                type="submit"
                                                disabled={walletBalance < teamFee}
                                                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#ff5b22] to-[#fbbf24] text-white text-sm font-black tracking-wide shadow-[0_0_20px_rgba(255,91,34,0.3)] hover:shadow-[0_0_40px_rgba(255,91,34,0.5)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none flex items-center gap-2"
                                            >
                                                Submit Registration
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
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
                    <div className="bg-[#111]/80 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.5)] sticky top-6 ring-1 ring-white/5">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
                            <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-2">
                                <svg className="w-5 h-5 text-[#ff5b22]" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                Registered Teams
                            </h2>
                            <span className="text-xs font-black text-[#ff5b22] bg-[#ff5b22]/10 border border-[#ff5b22]/20 rounded-lg px-3 py-1.5 shadow-[0_0_10px_rgba(255,91,34,0.2)]">
                                {registrations?.length || 0} / {tournament.max_teams}
                            </span>
                        </div>
                        <ul className="divide-y divide-white/5 max-h-[500px] overflow-y-auto custom-scrollbar">
                            {registrations?.map((reg: any, idx: number) => (
                                <li key={reg.team_id} className="flex items-center gap-4 p-5 hover:bg-white/5 transition-all duration-300 group">
                                    <span className="text-xs font-black text-gray-600 w-5 text-right group-hover:text-[#ff5b22] transition-colors">{idx + 1}</span>
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#222] to-[#111] border border-white/5 flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-lg overflow-hidden group-hover:border-[#ff5b22]/30 transition-all">
                                        {reg.teams?.logo_url
                                            ? <img src={reg.teams.logo_url} className="w-full h-full object-cover" alt="" />
                                            : reg.teams?.name?.substring(0, 2).toUpperCase()
                                        }
                                    </div>
                                    <span className="font-bold text-sm text-gray-200 group-hover:text-white transition-colors">{reg.teams?.name}</span>
                                </li>
                            ))}
                            {(!registrations || registrations.length === 0) && (
                                <div className="p-12 text-center flex flex-col items-center justify-center min-h-[300px]">
                                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-4 border border-white/10 shadow-[0_0_20px_rgba(255,255,255,0.05)] mx-auto">
                                        <svg className="w-8 h-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                                    </div>
                                    <h3 className="text-lg font-bold text-white mb-1">No Teams Yet</h3>
                                    <p className="text-[#888] text-sm font-medium mb-6">Be the first to secure your slot!</p>
                                    <div className="inline-block px-4 py-1.5 rounded-full bg-[#ff5b22]/10 border border-[#ff5b22]/20 text-[#ff5b22] text-xs font-black uppercase tracking-widest animate-pulse mx-auto">
                                        Slots Open
                                    </div>
                                </div>
                            )}
                        </ul>
                    </div>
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
