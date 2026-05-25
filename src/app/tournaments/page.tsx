'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Trophy, Calendar, Users, Clock, Zap, Eye } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

const GAME_FILTERS = ['All Games', 'BGMI', 'Free Fire', 'Call of Duty', 'Valorant']

/* ── 3D Tournament Card ── */
function TournamentCard3D({ match, index }: { match: any; index: number }) {
  const router = useRouter()
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-60, 60], [14, -14]), { stiffness: 200, damping: 24 })
  const rotateY = useSpring(useTransform(mx, [-60, 60], [-14, 14]), { stiffness: 200, damping: 24 })
  const imgScale = useTransform(my, [-60, 60], [1.06, 0.96])

  const handleCardClick = () => {
    if (match?.id) {
      router.push(`/tournaments/${match.id}`)
    } else {
      console.error('Tournament ID is missing:', match)
    }
  }

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    mx.set(e.clientX - r.left - r.width / 2)
    my.set(e.clientY - r.top - r.height / 2)
  }
  const onLeave = () => { mx.set(0); my.set(0) }

  const isLive = match.status === 'ongoing'
  const isClosed = match.status === 'closed'
  const fill = Math.min(100, Math.round(((match.registered_teams || 0) / (match.max_teams || 1)) * 100))

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.93 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.93 }}
      transition={{ duration: 0.45, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 900 }}
      className="group"
    >
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 4 + index * 0.5, repeat: Infinity, ease: 'easeInOut', delay: index * 0.4 }}
      >
        <motion.div
          ref={ref}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          onClick={handleCardClick}
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          className="relative rounded-xl overflow-hidden cursor-pointer"
        >
          {/* Base */}
          <div className="absolute inset-0 bg-[#111] rounded-xl" />
          {/* Hover glow border */}
          <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ boxShadow: 'inset 0 0 0 1.5px rgba(255,107,0,0.5), 0 0 30px -5px rgba(255,107,0,0.35)' }} />
          {/* Top shine */}
          <motion.div className="absolute inset-0 rounded-xl pointer-events-none"
            style={{ background: 'linear-gradient(135deg,rgba(255,255,255,0.05) 0%,transparent 40%)', opacity: useTransform(rotateY,[-14,14],[0.8,0]) }} />

          <div style={{ transform: 'translateZ(20px)', transformStyle: 'preserve-3d' }}>
            {/* Image */}
            <div className="relative h-44 overflow-hidden">
              <motion.img
                src={match.image_url || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop'}
                alt={match.title}
                className="w-full h-full object-cover"
                style={{ scale: imgScale }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/30 to-transparent" />
              {/* Game badge */}
              <div className="absolute top-3 left-3 px-2.5 py-0.5 rounded-sm text-[10px] font-black tracking-widest text-white"
                style={{ background: 'rgba(0,0,0,0.65)', border: '1px solid rgba(255,255,255,0.15)' }}>
                {match.game || 'TOURNAMENT'}
              </div>
              {/* Status */}
              {isClosed ? (
                <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-sm text-[10px] font-bold text-white" style={{ background: 'rgba(255,51,80,0.85)' }}>REGISTRATION CLOSED</div>
              ) : isLive ? (
                <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-[10px] font-bold text-white" style={{ background: 'rgba(0,0,0,0.55)' }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />LIVE
                </div>
              ) : null}
            </div>

            {/* Body */}
            <div className="p-4 space-y-3" style={{ transform: 'translateZ(10px)' }}>
              <h3 className="text-white font-bold text-[15px] leading-tight group-hover:text-[#ff6b00] transition-colors duration-300">{match.title}</h3>
              <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                <Calendar size={11} />
                <span>{match.start_time ? new Date(match.start_time).toLocaleDateString('en-IN', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' }) : 'TBD'}</span>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-0.5">Prize Pool</p>
                  <p className="text-[#fbbf24] font-black text-xl leading-none">₹{match.prize_pool ?? 0}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-0.5">Entry Fee</p>
                  <p className="text-[#ff6b00] font-black text-xl leading-none">₹{match.entry_fee ?? 0}</p>
                </div>
              </div>
              {/* Progress */}
              <div>
                <div className="h-[3px] w-full bg-[#1e1e1e] rounded-full overflow-hidden">
                  <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg,#ff6b00,#fbbf24)' }}
                    initial={{ width: 0 }} animate={{ width: `${fill}%` }}
                    transition={{ duration: 1, delay: index * 0.1 + 0.3, ease: 'easeOut' }} />
                </div>
                <div className="flex justify-end mt-1">
                  <span className="text-[10px] text-gray-600">{match.registered_teams || 0}/{match.max_teams || 25}</span>
                </div>
              </div>
              {/* CTA */}
              <motion.button
                onClick={(e) => {
                  e.stopPropagation()
                  if (match?.id) {
                    router.push(`/tournaments/${match.id}`)
                  }
                }}
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-gray-400 transition-all duration-300 group-hover:text-white"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                whileHover={{ background: 'rgba(255,107,0,0.12)', borderColor: 'rgba(255,107,0,0.4)', color: '#ff6b00' }}
                whileTap={{ scale: 0.97 }}
              >
                {isLive ? 'Match Live' : isClosed ? 'Closed' : 'Join Tournament'}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

type TabType = 'upcoming' | 'live'

const UPCOMING_MATCHES = [
    {
        id: 1,
        tournament: 'Valorant Champions',
        team1: 'Phoenix Esports',
        team2: 'Vortex Gaming',
        game: 'Valorant',
        time: 'Feb 20, 2026 - 6:00 PM',
        prize: '$5,000',
        players: '5v5',
        image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=250&fit=crop'
    },
    {
        id: 2,
        tournament: 'BGMI Pro League',
        team1: 'Titans Squad',
        team2: 'Storm Riders',
        game: 'BGMI',
        time: 'Feb 25, 2026 - 8:00 PM',
        prize: '$8,000',
        players: '4v4',
        image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=250&fit=crop'
    },
    {
        id: 3,
        tournament: 'Free Fire Masters',
        team1: 'Blaze Squad',
        team2: 'Ice Warriors',
        game: 'Free Fire',
        time: 'Feb 22, 2026 - 7:00 PM',
        prize: '$3,500',
        players: '4v4',
        image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400&h=250&fit=crop'
    },
    {
        id: 4,
        tournament: 'COD Mobile Showdown',
        team1: 'Shadow Kings',
        team2: 'Phantom Aces',
        game: 'COD',
        time: 'Mar 1, 2026 - 9:00 PM',
        prize: '$4,200',
        players: '5v5',
        image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=400&h=250&fit=crop'
    },
]

const LIVE_MATCHES = [
    {
        id: 1,
        tournament: 'Apex Legends Arena',
        team1: 'Neon Strike',
        team2: 'Frost Legion',
        game: 'Apex Legends',
        score: '2 - 1',
        viewers: '12.5K',
        status: 'Round 4/5',
        image: 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=400&h=250&fit=crop'
    },
    {
        id: 2,
        tournament: 'CS:GO Championship',
        team1: 'Elite Force',
        team2: 'Dark Hunters',
        game: 'CS:GO',
        score: '1 - 1',
        viewers: '18.2K',
        status: 'Round 3/5',
        image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&h=250&fit=crop'
    },
    {
        id: 3,
        tournament: 'Valorant Pro Series',
        team1: 'Thunder Squad',
        team2: 'Lightning Bolt',
        game: 'Valorant',
        score: '0 - 2',
        viewers: '9.8K',
        status: 'Round 3/5',
        image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=250&fit=crop'
    },
]

export default function TournamentsPage() {
    const [activeTab, setActiveTab] = useState<TabType>('upcoming')
    const [isBgmiFormOpen, setIsBgmiFormOpen] = useState(false)
    const [selectedMatch, setSelectedMatch] = useState<typeof UPCOMING_MATCHES[number] | null>(null)
    const [myTournaments, setMyTournaments] = useState<Array<{ id: string; title: string; start_time: string; status: string; teamName: string }>>([])
    const [isMyTournamentsLoading, setIsMyTournamentsLoading] = useState(true)
    const [myTournamentsError, setMyTournamentsError] = useState<string | null>(null)
    const [bgmiTournamentId, setBgmiTournamentId] = useState<string | null>(null)
    const [entryFee, setEntryFee] = useState<number | null>(null)
    const [walletBalance, setWalletBalance] = useState<number | null>(null)
    const [bgmiLoadError, setBgmiLoadError] = useState<string | null>(null)
    const [bgmiValidationError, setBgmiValidationError] = useState<string | null>(null)
    const [bgmiSuccessMessage, setBgmiSuccessMessage] = useState<string | null>(null)
    const [isBgmiSubmitting, setIsBgmiSubmitting] = useState(false)
    const [teamName, setTeamName] = useState('')
    const [leaderUid, setLeaderUid] = useState('')
    const [memberUids, setMemberUids] = useState('')
    const [dbUpcomingMatches, setDbUpcomingMatches] = useState<any[]>([])
    
    // Stable random seed to permanently defeat Chrome autofill without React re-renders breaking focus
    const [formRandId, setFormRandId] = useState('')
    useEffect(() => {
        setFormRandId(Math.random().toString(36).substring(2, 9))
    }, [])
    const [dbLiveMatches, setDbLiveMatches] = useState<any[]>([])
    const [isLoadingMatches, setIsLoadingMatches] = useState(true)

    const isBgmiMatch = useMemo(() => selectedMatch?.game === 'BGMI', [selectedMatch])

    const hasSufficientBalance = useMemo(() => {
        if (entryFee === null || walletBalance === null) {
            return false
        }
        return walletBalance >= entryFee
    }, [entryFee, walletBalance])

    const loadMyTournaments = useCallback(async () => {
        const supabase = createClient()
        setIsMyTournamentsLoading(true)
        setMyTournamentsError(null)

        const { data: authData, error: authError } = await supabase.auth.getUser()
        if (authError || !authData?.user) {
            setMyTournaments([])
            setIsMyTournamentsLoading(false)
            return
        }

        const { data: teamsData, error: teamsError } = await supabase
            .from('teams')
            .select('id, name')
            .eq('captain_id', authData.user.id)

        if (teamsError || !teamsData || teamsData.length === 0) {
            setMyTournaments([])
            setIsMyTournamentsLoading(false)
            return
        }

        const teamIds = teamsData.map((team: any) => team.id)

        const { data: registrations, error: registrationsError } = await supabase
            .from('tournament_registrations')
            .select('tournament_id, tournaments(id, title, start_time, status), teams(name)')
            .in('team_id', teamIds)

        if (registrationsError) {
            setMyTournamentsError(registrationsError.message)
            setMyTournaments([])
            setIsMyTournamentsLoading(false)
            return
        }

        const normalized = (registrations || [])
            .map((reg: any) => ({
                id: reg.tournaments?.id as string,
                title: reg.tournaments?.title as string,
                start_time: reg.tournaments?.start_time as string,
                status: reg.tournaments?.status as string,
                teamName: reg.teams?.name as string,
            }))
            .filter((item: any) => Boolean(item.id))

        setMyTournaments(normalized)
        setIsMyTournamentsLoading(false)
    }, [])

    const openBgmiForm = async (match: (typeof UPCOMING_MATCHES)[number]) => {
        if (match.game !== 'BGMI') {
            return
        }
        const supabase = createClient()
        setIsBgmiFormOpen(true)
        setSelectedMatch(match)
        setBgmiLoadError(null)
        setBgmiValidationError(null)
        setBgmiSuccessMessage(null)
        setIsBgmiSubmitting(false)
        setTeamName('')
        setLeaderUid('')
        setMemberUids('')
        setEntryFee(null)
        setWalletBalance(null)

        const { data: authData, error: authError } = await supabase.auth.getUser()
        if (authError || !authData?.user) {
            setBgmiLoadError('Please sign in to register for BGMI.')
            return
        }

        const { data: tournament, error: tournamentError } = await supabase
            .from('tournaments')
            .select('id, entry_fee, max_teams')
            .eq('title', match.tournament)
            .single()

        if (tournamentError || !tournament) {
            setBgmiLoadError('Tournament not found. Please contact support.')
            return
        }

        const { data: wallet, error: walletError } = await supabase
            .from('user_wallets')
            .select('balance')
            .eq('user_id', authData.user.id)
            .maybeSingle()

        if (walletError) {
            setBgmiLoadError(walletError.message)
            return
        }

        setBgmiTournamentId(tournament.id)
        setEntryFee(Number(tournament.entry_fee ?? 0))
        setWalletBalance(Number(wallet?.balance ?? 0))
    }

    const closeBgmiForm = () => {
        setIsBgmiFormOpen(false)
        setSelectedMatch(null)
    }

    useEffect(() => {
        loadMyTournaments()
    }, [loadMyTournaments])

    // Fetch tournaments from database
    useEffect(() => {
        const fetchTournaments = async () => {
            setIsLoadingMatches(true)
            const supabase = createClient()

            // 1. Fetch all tournaments
            const { data, error } = await supabase
                .from('tournaments')
                .select('*')
                .order('start_time', { ascending: true })

            if (!error && data) {
                // 2. Fetch registration counts per tournament
                const { data: regData } = await supabase
                    .from('tournament_registrations')
                    .select('tournament_id')

                // 3. Count registrations per tournament_id
                const regCountMap: Record<string, number> = {}
                for (const reg of regData || []) {
                    regCountMap[reg.tournament_id] = (regCountMap[reg.tournament_id] || 0) + 1
                }

                // 4. Merge counts into tournament objects
                const enriched = data.map((t: any) => ({
                    ...t,
                    registered_teams: regCountMap[t.id] || 0,
                }))

                const upcoming = enriched.filter((t: any) => t.status === 'upcoming' || t.status === 'draft')
                const live = enriched.filter((t: any) => t.status === 'ongoing')
                setDbUpcomingMatches(upcoming)
                setDbLiveMatches(live)
            }
            setIsLoadingMatches(false)
        }
        fetchTournaments()
    }, [])

    const [activeGameFilter, setActiveGameFilter] = useState('All Games')

    const filteredUpcoming = activeGameFilter === 'All Games'
        ? dbUpcomingMatches
        : dbUpcomingMatches.filter((m: any) => (m.game || '').toLowerCase().includes(activeGameFilter.toLowerCase()))

    const filteredLive = activeGameFilter === 'All Games'
        ? dbLiveMatches
        : dbLiveMatches.filter((m: any) => (m.game || '').toLowerCase().includes(activeGameFilter.toLowerCase()))

    const totalShown = filteredUpcoming.length + filteredLive.length

    return (
        <div className="min-h-screen bg-[#0a0a0a] pt-24 pb-16 relative overflow-hidden">
            {/* Ambient glows */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/3 w-[500px] h-[300px] rounded-full blur-[140px] opacity-[0.05]" style={{ background: '#ff6b00' }} />
                <div className="absolute bottom-0 right-1/3 w-[400px] h-[300px] rounded-full blur-[120px] opacity-[0.04]" style={{ background: '#9b59ff' }} />
            </div>

            <div className="container mx-auto px-6 relative z-10">
                {/* ── Live Tournaments Header ── */}
                <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                    <div>
                        <motion.h1
                            className="text-3xl md:text-4xl font-black mb-2"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.55 }}
                        >
                            <span className="text-white">Live </span>
                            <span className="text-[#ff6b00]" style={{ textShadow: '0 0 30px rgba(255,107,0,0.5)' }}>Tournaments</span>
                        </motion.h1>
                        <p className="text-gray-500 text-sm">Join exciting tournaments and compete with players from across India</p>
                    </div>
                    <motion.div className="flex gap-4"
                        initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.55, delay: 0.1 }}>
                        <div className="text-center px-5 py-3 rounded-xl bg-[#111] border border-[#1e1e1e]">
                            <p className="text-[#ff6b00] font-black text-2xl leading-none">{dbUpcomingMatches.length}</p>
                            <p className="text-gray-500 text-[10px] tracking-widest uppercase mt-1">Active</p>
                        </div>
                        <div className="text-center px-5 py-3 rounded-xl bg-[#111] border border-[#1e1e1e]">
                            <p className="text-green-400 font-black text-2xl leading-none">{dbLiveMatches.length}</p>
                            <p className="text-gray-500 text-[10px] tracking-widest uppercase mt-1">Live Now</p>
                        </div>
                    </motion.div>
                </div>

                {/* ── Filter Tabs ── */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-3 flex-wrap">
                        <span className="text-[10px] font-black tracking-widest text-gray-600 uppercase">Games</span>
                        <div className="flex flex-wrap gap-2">
                            {GAME_FILTERS.map((g) => (
                                <button key={g} onClick={() => setActiveGameFilter(g)}
                                    className="relative flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200"
                                    style={{ color: activeGameFilter === g ? '#fff' : '#555', border: activeGameFilter === g ? '1px solid rgba(255,107,0,0.4)' : '1px solid transparent' }}>
                                    {activeGameFilter === g && <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#ff6b00', boxShadow: '0 0 6px #ff6b00' }} />}
                                    {g}
                                    {activeGameFilter === g && (
                                        <motion.div layoutId="filter-pill" className="absolute inset-0 rounded-full"
                                            style={{ background: 'rgba(255,107,0,0.08)' }}
                                            transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                    <span className="text-[11px] font-bold text-gray-600 px-3 py-1 rounded-full bg-[#111] border border-[#1e1e1e]">
                        {isLoadingMatches ? '…' : totalShown} TOTAL
                    </span>
                </div>

                {/* Divider */}
                <div className="h-[1px] bg-gradient-to-r from-transparent via-[#2a2a2a] to-transparent mb-8" />

                {/* ── 3D Cards Grid ── */}
                {isLoadingMatches ? (
                    <div className="text-center text-gray-500 py-20">Loading tournaments…</div>
                ) : totalShown === 0 ? (
                    <div className="text-center text-gray-500 py-20">No tournaments found. Check back soon!</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16" style={{ perspective: 1600 }}>
                        <AnimatePresence mode="popLayout">
                            {[...filteredLive, ...filteredUpcoming].map((match: any, i: number) => (
                                <TournamentCard3D
                                    key={match.id}
                                    match={match}
                                    index={i}
                                />
                            ))}
                        </AnimatePresence>
                    </div>
                )}


                {isBgmiFormOpen && isBgmiMatch && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
                        <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-[#111]/80 backdrop-blur-xl p-8 text-white shadow-[0_0_50px_rgba(255,107,0,0.15)] ring-1 ring-white/5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h2 className="text-3xl font-black">BGMI Team Registration</h2>
                                    <p className="mt-1 text-sm font-medium text-gray-400">{selectedMatch?.tournament}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={closeBgmiForm}
                                    className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm font-semibold text-gray-300 transition-all hover:bg-white/10 hover:text-white"
                                >
                                    Close
                                </button>
                            </div>

                            <form
                                className="mt-8 space-y-6"
                                autoComplete="off"
                                onSubmit={async (event) => {
                                    event.preventDefault()
                                    setBgmiValidationError(null)
                                    setBgmiSuccessMessage(null)

                                    if (!bgmiTournamentId) {
                                        setBgmiValidationError('Tournament is not ready yet. Please try again.')
                                        return
                                    }

                                    if (entryFee === null || walletBalance === null) {
                                        setBgmiValidationError('Unable to verify wallet balance. Please refresh.')
                                        return
                                    }

                                    if (!hasSufficientBalance) {
                                        setBgmiValidationError('Insufficient balance for this entry fee.')
                                        return
                                    }

                                    const trimmedTeamName = teamName.trim()
                                    const trimmedLeaderUid = leaderUid.trim()

                                    if (!trimmedTeamName) {
                                        setBgmiValidationError('Team name is required.')
                                        return
                                    }

                                    if (!trimmedLeaderUid) {
                                        setBgmiValidationError('Leader UID is required.')
                                        return
                                    }

                                    if (!/^[0-9]+$/.test(trimmedLeaderUid)) {
                                        setBgmiValidationError('Leader UID must be numeric.')
                                        return
                                    }

                                    const parsedMembers = memberUids
                                        .split(/[\n,]+/)
                                        .map((value: string) => value.trim())
                                        .filter(Boolean)

                                    if (parsedMembers.length !== 4) {
                                        setBgmiValidationError('Exactly 4 member UIDs are required.')
                                        return
                                    }

                                    if (parsedMembers.some((uid) => !/^[0-9]+$/.test(uid))) {
                                        setBgmiValidationError('Member UIDs must be numeric.')
                                        return
                                    }

                                    const uniqueMembers = new Set(parsedMembers)
                                    if (uniqueMembers.size !== parsedMembers.length) {
                                        setBgmiValidationError('Duplicate member UIDs are not allowed.')
                                        return
                                    }

                                    if (uniqueMembers.has(trimmedLeaderUid)) {
                                        setBgmiValidationError('Leader UID cannot be included in member list.')
                                        return
                                    }

                                    setIsBgmiSubmitting(true)
                                    const supabase = createClient()
                                    
                                    // Hard auth validation
                                    const { data: { user }, error: authError } = await supabase.auth.getUser()
                                    if (!user || authError) {
                                        setBgmiValidationError('You must be securely logged in to register.')
                                        setIsBgmiSubmitting(false)
                                        return
                                    }

                                    const { error } = await supabase.rpc('register_bgmi_team', {
                                        p_tournament_id: bgmiTournamentId,
                                        p_team_name: trimmedTeamName,
                                        p_leader_uid: trimmedLeaderUid,
                                        p_member_uids: parsedMembers,
                                    })

                                    if (error) {
                                        setBgmiValidationError(error.message)
                                        setIsBgmiSubmitting(false)
                                        return
                                    }

                                    // Immediately refresh wallet balance from DB so UI updates right away
                                    const { data: updatedWallet } = await supabase
                                        .from('user_wallets')
                                        .select('balance')
                                        .eq('user_id', user.id)
                                        .maybeSingle()
                                    
                                    if (updatedWallet) {
                                        setWalletBalance(Number(updatedWallet.balance))
                                    }

                                    setBgmiSuccessMessage('Registration successful! ₹' + entryFee + ' deducted from your wallet.')
                                    setIsBgmiSubmitting(false)
                                    await loadMyTournaments()
                                }}
                            >
                                <div className="grid gap-3 rounded-lg border border-white/10 bg-black/40 p-4 text-sm text-gray-300">
                                    <div className="flex items-center justify-between">
                                        <span>Entry Fee</span>
                                        <span className="font-semibold text-white">₹{entryFee ?? '—'}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span>Wallet Balance</span>
                                        <span className="font-semibold text-white">₹{walletBalance ?? '—'}</span>
                                    </div>
                                    {!hasSufficientBalance && entryFee !== null && walletBalance !== null && (
                                        <div className="rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-200">
                                            Insufficient balance to register for this tournament.
                                        </div>
                                    )}
                                </div>

                                {bgmiLoadError && (
                                    <div className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-200">
                                        {bgmiLoadError}
                                    </div>
                                )}

                                {bgmiValidationError && (
                                    <div className="rounded-md border border-red-500/40 bg-red-500/10 px-4 py-2 text-sm text-red-200">
                                        {bgmiValidationError}
                                    </div>
                                )}

                                {bgmiSuccessMessage && (
                                    <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-200">
                                        {bgmiSuccessMessage}
                                    </div>
                                )}

                                {/* Chrome Autofill Trap */}
                                <div style={{ display: 'none' }} aria-hidden="true">
                                    <input type="text" name="prevent_autofill_email" id="prevent_autofill_email" />
                                    <input type="password" name="prevent_autofill_pwd" id="prevent_autofill_pwd" />
                                </div>

                                <div className="grid gap-5 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-200">Team Name *</label>
                                        <input
                                            required
                                            type="text"
                                            name={`team_${formRandId}`}
                                            autoComplete="new-password"
                                            autoCorrect="off"
                                            autoCapitalize="off"
                                            data-lpignore="true"
                                            spellCheck="false"
                                            placeholder="Enter team name"
                                            value={teamName}
                                            onChange={(event) => {
                                                console.log("[DEBUG] Team Name changing to:", event.target.value);
                                                setTeamName(event.target.value);
                                            }}
                                            className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition-all duration-300 focus:border-[#ff6b00] focus:bg-white/5 focus:ring-1 focus:ring-[#ff6b00]"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-gray-200">Team Leader In-Game ID *</label>
                                        <input
                                            required
                                            type="text"
                                            name={`leader_${formRandId}`}
                                            autoComplete="new-password"
                                            autoCorrect="off"
                                            autoCapitalize="off"
                                            data-lpignore="true"
                                            spellCheck="false"
                                            placeholder="LEADER GAME UID"
                                            value={leaderUid}
                                            onChange={(event) => setLeaderUid(event.target.value)}
                                            className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition-all duration-300 focus:border-[#ff6b00] focus:bg-white/5 focus:ring-1 focus:ring-[#ff6b00]"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-gray-200">Team Member In-Game IDs *</label>
                                    <textarea
                                        required
                                        name={`members_${formRandId}`}
                                        autoComplete="new-password"
                                        autoCorrect="off"
                                        autoCapitalize="off"
                                        data-lpignore="true"
                                        spellCheck="false"
                                        rows={4}
                                        placeholder="ENTER ALL TEAM MEMBER GAME UIDs (ONE PER LINE)"
                                        value={memberUids}
                                        onChange={(event) => setMemberUids(event.target.value)}
                                        className="w-full rounded-xl border border-white/10 bg-black/40 px-4 py-3 text-sm text-white outline-none transition-all duration-300 focus:border-[#ff6b00] focus:bg-white/5 focus:ring-1 focus:ring-[#ff6b00]"
                                    />
                                    <p className="text-xs font-medium text-gray-500">Include all members except the team leader.</p>
                                </div>

                                <div className="flex items-center justify-end gap-4 pt-2">
                                    <button
                                        type="button"
                                        onClick={closeBgmiForm}
                                        className="rounded-xl border border-white/10 bg-white/5 px-6 py-2.5 text-sm font-semibold text-gray-300 transition-all duration-300 hover:bg-white/10 hover:text-white"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={!hasSufficientBalance || Boolean(bgmiLoadError) || isBgmiSubmitting}
                                        className="rounded-xl bg-gradient-to-r from-[#ff6b00] to-[#fbbf24] px-6 py-2.5 text-sm font-bold text-white shadow-[0_0_20px_rgba(255,107,0,0.3)] transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,107,0,0.5)] disabled:opacity-50 disabled:hover:scale-100"
                                    >
                                        {isBgmiSubmitting ? 'Submitting...' : 'Submit Registration'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
