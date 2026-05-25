'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'

export function GamingHero() {
    const [stats, setStats] = React.useState({ players: '500+', prizes: '₹10k+', tournaments: '10+' })
    const [isVideoLoaded, setIsVideoLoaded] = React.useState(false)

    React.useEffect(() => {
        setIsVideoLoaded(true)
        async function fetchStats() {
            const supabase = createClient()
            
            // Fetch total players
            const { count: playerCount } = await supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true })

            // Fetch total prize pool and tournament count
            const { data: tourneyData } = await supabase
                .from('tournaments')
                .select('prize_pool')

            const totalPrize = tourneyData?.reduce((sum: number, t: any) => sum + (t.prize_pool || 0), 0) || 0
            const tourneyCount = tourneyData?.length || 0

            setStats({
                players: `${playerCount || 0}+`,
                prizes: `₹${(totalPrize / 1000).toFixed(0)}k+`,
                tournaments: `${tourneyCount}+`
            })
        }
        fetchStats()
    }, [])

    const STATS_DATA = [
        { value: stats.players, label: 'Players' },
        { value: stats.prizes, label: 'Prize Pool' },
        { value: stats.tournaments, label: 'Tournaments' },
    ]

    return (
        <section className="relative w-full min-h-[calc(100vh-64px)] flex items-center overflow-hidden bg-[#0a0a0a]">

            <style>{`
                @keyframes shimmerSweep {
                    0%   { background-position: -200% center; }
                    100% { background-position: 200% center; }
                }
                @keyframes borderPulse {
                    0%,100% { box-shadow: 0 0 10px rgba(255,107,0,0.35); }
                    50%     { box-shadow: 0 0 24px rgba(255,107,0,0.7); }
                }
                @keyframes floatUp {
                    0%   { transform: translateY(0px); opacity: 0.6; }
                    50%  { transform: translateY(-18px); opacity: 1; }
                    100% { transform: translateY(0px); opacity: 0.6; }
                }
                @keyframes scanline {
                    0%   { top: -10%; }
                    100% { top: 110%; }
                }
                @keyframes maniaGlow {
                    0%,100% { text-shadow: 0 0 20px rgba(255,140,0,0.5), 0 0 50px rgba(255,80,0,0.2); }
                    50%     { text-shadow: 0 0 40px rgba(255,140,0,0.9), 0 0 80px rgba(255,80,0,0.4), 0 0 120px rgba(255,50,0,0.15); }
                }
            `}</style>

            {/* ── Background ── */}
            <div className="absolute inset-0 z-0 bg-[#0a0a0a]">
                {isVideoLoaded && (
                    <video
                        src="/videos/bgmi-background.webm"
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="absolute inset-0 object-cover w-full h-full opacity-100 transition-opacity duration-1000"
                    />
                )}
                {/* Fades */}
                <div className="absolute inset-y-0 left-0 w-48 bg-gradient-to-r from-[#0a0a0a] to-transparent" />
                <div className="absolute inset-y-0 right-0 w-48 bg-gradient-to-l from-[#0a0a0a] to-transparent" />
                <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#0a0a0a] to-transparent" />
                <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
                <div className="absolute inset-0 bg-black/20" />

                {/* Subtle scanline */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-[0.025]">
                    <div style={{
                        position: 'absolute', left: 0, right: 0, height: '35%',
                        background: 'linear-gradient(to bottom, transparent, rgba(255,255,255,0.07), transparent)',
                        animation: 'scanline 8s linear infinite',
                    }} />
                </div>

                {/* Diagonal accent lines */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
                    <line x1="22%" y1="0" x2="18%" y2="100%" stroke="rgba(255,107,0,0.18)" strokeWidth="1" />
                    <line x1="43%" y1="0" x2="39%" y2="100%" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
                    <line x1="64%" y1="0" x2="60%" y2="100%" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
                    <line x1="82%" y1="0" x2="78%" y2="100%" stroke="rgba(255,107,0,0.12)" strokeWidth="1" />
                </svg>
            </div>

            {/* ── Ambient center glow ── */}
            <div className="absolute inset-0 z-[1] pointer-events-none flex items-center justify-center">
                <div style={{
                    width: 600, height: 300, borderRadius: '50%',
                    background: 'radial-gradient(ellipse, rgba(255,107,0,0.08) 0%, transparent 70%)',
                    filter: 'blur(60px)',
                    animation: 'floatUp 6s ease-in-out infinite',
                }} />
            </div>

            {/* ── Content ── */}
            <div className="relative z-10 w-full flex flex-col items-center justify-center text-center px-6 py-20">

                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="inline-flex items-center gap-2 mb-7 px-4 py-1.5 rounded-full"
                    style={{
                        background: 'rgba(255,107,0,0.08)',
                        border: '1px solid rgba(255,107,0,0.35)',
                        animation: 'borderPulse 3s ease-in-out infinite',
                    }}
                >
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff6b00] animate-pulse" />
                    <span className="text-[#ff9944] text-[11px] font-bold tracking-[0.25em] uppercase">
                        #1 Tournament Platform in India
                    </span>
                </motion.div>

                {/* Title */}
                <motion.h1
                    className="font-black leading-[1.05] tracking-tight mb-4"
                    style={{ fontSize: 'clamp(2.8rem,6.5vw,6rem)' }}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.65, delay: 0.15, ease: 'easeOut' }}
                >
                    {/* "Battle" — white with soft glow */}
                    <span
                        className="text-white"
                        style={{ textShadow: '0 2px 40px rgba(255,255,255,0.12)' }}
                    >
                        Battle{' '}
                    </span>
                    {/* "Mania" — gradient orange with shimmer + glow */}
                    <span
                        style={{
                            background: 'linear-gradient(135deg, #ffb347 0%, #ff6b00 45%, #ff3300 100%)',
                            WebkitBackgroundClip: 'text',
                            WebkitTextFillColor: 'transparent',
                            backgroundClip: 'text',
                            animation: 'maniaGlow 3s ease-in-out infinite',
                            display: 'inline-block',
                        }}
                    >
                        Mania
                    </span>
                </motion.h1>

                {/* Shimmer underline */}
                <motion.div
                    initial={{ scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.6 }}
                    style={{
                        height: 2,
                        width: 'min(360px, 60vw)',
                        borderRadius: 4,
                        background: 'linear-gradient(90deg, transparent, #ff9944, #ff6b00, #ff9944, transparent)',
                        backgroundSize: '200% auto',
                        animation: 'shimmerSweep 2.5s linear infinite',
                        marginBottom: '1.5rem',
                    }}
                />

                {/* Tagline */}
                <motion.p
                    className="text-gray-400 font-medium tracking-[0.14em] uppercase mb-10 max-w-md"
                    style={{ fontSize: 'clamp(0.65rem, 1.5vw, 0.85rem)' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.7, delay: 0.4 }}
                >
                    Unleash the power, dominate the field.<br />
                    Enter the ultimate battleground.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    className="flex flex-wrap items-center justify-center gap-4 mb-16"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.55 }}
                >
                    {/* Primary */}
                    <Link
                        href="/tournaments"
                        className="relative overflow-hidden px-8 py-3 font-bold text-sm tracking-widest uppercase rounded-full text-white hover:scale-105 transition-transform duration-200"
                        style={{
                            background: 'linear-gradient(135deg, #ff8c00, #ff4500)',
                            boxShadow: '0 0 24px rgba(255,107,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18)',
                        }}
                    >
                        <span className="relative z-10">Join Tournament</span>
                        <span className="absolute inset-0 pointer-events-none" style={{
                            background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.2) 50%, transparent 60%)',
                            backgroundSize: '200% auto',
                            animation: 'shimmerSweep 2s linear infinite',
                        }} />
                    </Link>

                    {/* Secondary */}
                    <Link
                        href="/tournaments"
                        className="px-8 py-3 font-bold text-sm tracking-widest uppercase rounded-full text-white hover:scale-105 transition-all duration-200"
                        style={{
                            background: 'rgba(255,255,255,0.06)',
                            border: '1px solid rgba(255,255,255,0.18)',
                        }}
                    >
                        Explore Matches
                    </Link>
                </motion.div>

                {/* Stats row */}
                <motion.div
                    className="flex items-center justify-center gap-10 md:gap-16"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.75 }}
                >
                    {STATS_DATA.map((stat, i) => (
                        <div key={i} className="flex flex-col items-center gap-0.5">
                            <span className="text-white font-black text-2xl md:text-3xl leading-none"
                                style={{ textShadow: '0 0 20px rgba(255,140,0,0.4)' }}>
                                {stat.value}
                            </span>
                            <span className="text-gray-500 text-[10px] tracking-[0.18em] uppercase mt-1">{stat.label}</span>
                        </div>
                    ))}
                </motion.div>
            </div>
        </section>
    )
}
