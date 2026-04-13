'use client'

import React, { useState, useRef, useEffect } from 'react'
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion'
import { Calendar, Users, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const GAMES = ['All Games', 'BGMI', 'Free Fire', 'Call of Duty', 'Valorant']

/* ─────────────────────────────────────────
   3D Tournament Card
───────────────────────────────────────── */
function TournamentCard({ t, index }: { t: any; index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)

  const rotateX = useSpring(useTransform(my, [-60, 60], [14, -14]), { stiffness: 200, damping: 24 })
  const rotateY = useSpring(useTransform(mx, [-60, 60], [-14, 14]), { stiffness: 200, damping: 24 })
  const brightness = useSpring(useTransform(my, [-60, 60], [1.08, 0.94]), { stiffness: 200, damping: 24 })

  const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    mx.set(e.clientX - rect.left - rect.width / 2)
    my.set(e.clientY - rect.top - rect.height / 2)
  }
  const handleLeave = () => { mx.set(0); my.set(0) }

  const fill = Math.round((t.slots / t.maxSlots) * 100)

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.94 }}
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
          onMouseMove={handleMouse}
          onMouseLeave={handleLeave}
          style={{ rotateX, rotateY, filter: `brightness(${brightness})`, transformStyle: 'preserve-3d' }}
          className="relative rounded-xl overflow-hidden cursor-default"
        >
          <div className="absolute inset-0 bg-[#111111] rounded-xl" />
          <div
            className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ boxShadow: 'inset 0 0 0 1.5px rgba(255,107,0,0.5), 0 0 30px -5px rgba(255,107,0,0.35)' }}
          />
          <motion.div
            className="absolute inset-0 rounded-xl pointer-events-none"
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, transparent 40%)',
              opacity: useTransform(rotateY, [-14, 14], [0.8, 0]),
            }}
          />
          <div style={{ transform: 'translateZ(20px)', transformStyle: 'preserve-3d' }}>
            <div className="relative h-44 overflow-hidden">
              <motion.img
                src={t.image}
                alt={t.name}
                className="w-full h-full object-cover"
                style={{ scale: useTransform(my, [-60, 60], [1.04, 0.98]) }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-[#111]/30 to-transparent" />
              <div
                className="absolute top-3 left-3 px-2.5 py-0.5 rounded-sm text-[10px] font-black tracking-widest text-white"
                style={{ background: 'rgba(0,0,0,0.65)', border: '1px solid rgba(255,255,255,0.15)' }}
              >
                {t.game}
              </div>
              {t.status === 'closed' ? (
                <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-sm text-[10px] font-bold text-white"
                  style={{ background: 'rgba(255,51,80,0.85)' }}>
                  REGISTRATION CLOSED
                </div>
              ) : t.status === 'live' ? (
                <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm text-[10px] font-bold text-white"
                  style={{ background: 'rgba(0,0,0,0.55)' }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  LIVE
                </div>
              ) : (
                <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-sm text-[10px] font-bold text-white"
                  style={{ background: 'rgba(255,107,0,0.85)' }}>
                  UPCOMING
                </div>
              )}
            </div>
            <div className="p-4 space-y-3" style={{ transform: 'translateZ(10px)' }}>
              <h3 className="text-white font-bold text-[15px] leading-tight group-hover:text-[#ff6b00] transition-colors duration-300">
                {t.name}
              </h3>
              <div className="flex items-center gap-1.5 text-gray-500 text-xs">
                <Calendar size={11} />
                <span>{t.time}</span>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-0.5">Prize Pool</p>
                  <p className="text-[#fbbf24] font-black text-xl leading-none">{t.prize}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-600 uppercase tracking-widest mb-0.5">Entry Fee</p>
                  <p className="text-[#ff6b00] font-black text-xl leading-none">{t.entry}</p>
                </div>
              </div>
              <div>
                <div className="h-[3px] w-full bg-[#1e1e1e] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: 'linear-gradient(90deg, #ff6b00, #fbbf24)' }}
                    initial={{ width: 0 }}
                    animate={{ width: `${fill}%` }}
                    transition={{ duration: 1, delay: index * 0.1 + 0.3, ease: 'easeOut' }}
                  />
                </div>
                <div className="flex justify-end mt-1">
                  <span className="text-[10px] text-gray-600">{t.slots}/{t.maxSlots}</span>
                </div>
              </div>
              <motion.button
                className="w-full py-2.5 rounded-lg text-sm font-semibold text-gray-400 transition-all duration-300 group-hover:text-white"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}
                whileHover={{ background: 'rgba(255,107,0,0.12)', borderColor: 'rgba(255,107,0,0.4)', color: '#ff6b00' }}
                whileTap={{ scale: 0.97 }}
              >
                {t.status === 'live' ? 'Match Live' : t.status === 'closed' ? 'Closed' : 'Register Now'}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  )
}

/* ─────────────────────────────────────────
   Section Export
 ───────────────────────────────────────── */
export function LiveTournaments() {
  const [activeFilter, setActiveFilter] = useState('All Games')
  const [tournaments, setTournaments] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchTournaments() {
      setIsLoading(true)
      const supabase = createClient()
      
      const { data: dbTournaments, error: tournamentError } = await supabase
        .from('tournaments')
        .select('*')
        .order('start_time', { ascending: true })

      if (tournamentError) {
        console.error('Error fetching tournaments:', tournamentError)
        setIsLoading(false)
        return
      }

      const { data: registrationData } = await supabase
        .from('tournament_registrations')
        .select('tournament_id')

      const regCounts: Record<string, number> = {}
      for (const reg of (registrationData || [])) {
        regCounts[reg.tournament_id] = (regCounts[reg.tournament_id] || 0) + 1
      }

      const normalized = (dbTournaments || [])
        .filter((t: any) => t.status !== 'draft')
        .map((t: any) => ({
            id: t.id,
            name: t.title,
            game: t.game?.toUpperCase() || 'UNKNOWN',
            image: t.image_url || 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=400&fit=crop',
            time: t.start_time ? new Date(t.start_time).toLocaleString('en-IN', { 
                day: 'numeric', 
                month: 'short', 
                hour: '2-digit', 
                minute: '2-digit' 
            }) : 'TBD',
            prize: `₹${t.prize_pool || 0}`,
            entry: `₹${t.entry_fee || 0}`,
            slots: regCounts[t.id] || 0,
            maxSlots: t.max_teams || 25,
            status: t.status === 'ongoing' ? 'live' : t.status === 'completed' ? 'closed' : 'upcoming',
            category: t.game || 'Other'
        }))

      setTournaments(normalized)
      setIsLoading(false)
    }

    fetchTournaments()
  }, [])

  const filtered =
    activeFilter === 'All Games'
      ? tournaments
      : tournaments.filter((t: any) => t.category.toLowerCase() === activeFilter.toLowerCase())

  const activeCount = tournaments.filter((t: any) => t.status === 'live').length
  const upcomingCount = tournaments.filter((t: any) => t.status === 'upcoming').length

  return (
    <section className="py-20 bg-[#0a0a0a] relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[500px] h-[300px] rounded-full blur-[140px] opacity-[0.05]"
          style={{ background: '#ff6b00' }} />
        <div className="absolute bottom-0 right-1/3 w-[400px] h-[300px] rounded-full blur-[120px] opacity-[0.04]"
          style={{ background: '#9b59ff' }} />
      </div>

      <div className="container mx-auto px-6 max-w-6xl relative z-10">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <motion.h2
              className="text-3xl md:text-4xl font-black mb-2"
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
            >
              <span className="text-white">Live </span>
              <span className="text-[#ff6b00]" style={{ textShadow: '0 0 30px rgba(255,107,0,0.5)' }}>
                Tournaments
              </span>
            </motion.h2>
            <p className="text-gray-500 text-sm">
              Join exciting tournaments and compete with players from across India
            </p>
          </div>

          <motion.div
            className="flex gap-4"
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.1 }}
          >
            <div className="text-center px-5 py-3 rounded-xl bg-[#111] border border-[#1e1e1e]">
              <p className="text-[#ff6b00] font-black text-2xl leading-none">{upcomingCount}</p>
              <p className="text-gray-500 text-[10px] tracking-widest uppercase mt-1">Active</p>
            </div>
            <div className="text-center px-5 py-3 rounded-xl bg-[#111] border border-[#1e1e1e]">
              <p className="text-green-400 font-black text-2xl leading-none">{activeCount}</p>
              <p className="text-gray-500 text-[10px] tracking-widest uppercase mt-1">Live Now</p>
            </div>
          </motion.div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[10px] font-black tracking-widest text-gray-600 uppercase">Games</span>
            <div className="flex flex-wrap gap-2">
              {GAMES.map((g) => (
                <button
                  key={g}
                  onClick={() => setActiveFilter(g)}
                  className="relative flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200"
                  style={{
                    color: activeFilter === g ? '#ffffff' : '#555',
                    border: activeFilter === g ? '1px solid rgba(255,107,0,0.4)' : '1px solid transparent',
                  }}
                >
                  {activeFilter === g && (
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#ff6b00', boxShadow: '0 0 6px #ff6b00' }} />
                  )}
                  {g}
                  {activeFilter === g && (
                    <motion.div
                      layoutId="filter-active"
                      className="absolute inset-0 rounded-full"
                      style={{ background: 'rgba(255,107,0,0.08)' }}
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
          <span className="text-[11px] font-bold text-gray-600 px-3 py-1 rounded-full bg-[#111] border border-[#1e1e1e]">
            {isLoading ? '...' : filtered.length} TOTAL
          </span>
        </div>

        <div className="h-[1px] bg-gradient-to-r from-transparent via-[#2a2a2a] to-transparent mb-8" />

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
             <Loader2 className="w-10 h-10 text-[#ff6b00] animate-spin" />
             <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">Loading Live Battles...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-600 font-bold uppercase tracking-widest italic">
            No Active Tournaments Found
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" style={{ perspective: 1600 }}>
            <AnimatePresence mode="popLayout">
              {filtered.map((t: any, i: number) => (
                <TournamentCard key={t.id} t={t} index={i} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  )
}
