'use client'

import React from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Users, User, Trophy, Calendar, Medal } from 'lucide-react'

const MOCK_TOURNAMENTS = [
    {
        id: 1,
        name: "Azariaria's Battlegrounds",
        subtitle: 'Torneo individual',
        image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&h=500&fit=crop',
        status: 'Playing',
        type: 'Team',
        prize: '$4,589.97',
        entry: 'Entry ₹100 / player',
        date: 'Oct 07, 8:10 AM',
        teams: '12/25 Teams',
        players: '48/100 Players',
        teamSize: 4,
        entryFeePerPlayer: 100,
        totalTeamFee: 400,
        maxPlayers: 100,
        maxTeams: 25,
        joinedTeams: 12,
        accent: 'green',
    },
    {
        id: 2,
        name: 'Superliga Weekly',
        subtitle: 'Torneo individual',
        image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800&h=500&fit=crop',
        status: 'Playing',
        type: 'Team',
        prize: '$4,509.97',
        entry: 'Entry ₹100 / player',
        date: 'Oct 07, 8:10 AM',
        teams: '18/25 Teams',
        players: '72/100 Players',
        teamSize: 4,
        entryFeePerPlayer: 100,
        totalTeamFee: 400,
        maxPlayers: 100,
        maxTeams: 25,
        joinedTeams: 18,
        accent: 'orange',
    },
    {
        id: 3,
        name: 'Liga Triunfo',
        subtitle: 'Torneo individual',
        image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=800&h=500&fit=crop',
        status: 'Playing',
        type: 'Team',
        prize: '$4,589.97',
        entry: 'Entry ₹100 / player',
        date: 'Oct 07, 8:10 AM',
        teams: '7/25 Teams',
        players: '28/100 Players',
        teamSize: 4,
        entryFeePerPlayer: 100,
        totalTeamFee: 400,
        maxPlayers: 100,
        maxTeams: 25,
        joinedTeams: 7,
        accent: 'green',
    },
]

export function TournamentsGrid() {
    return (
        <section className="relative overflow-hidden py-16 bg-[#0d0d0d]">
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute left-1/2 top-10 h-56 w-56 -translate-x-1/2 rounded-full bg-[#ff5722]/10 blur-3xl" />
                <div className="absolute right-0 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[#ff5722]/15 blur-3xl" />
                <div className="absolute bottom-10 left-10 h-48 w-48 rounded-full bg-[#ff8a50]/10 blur-3xl" />
            </div>

            <div className="container mx-auto px-4 lg:px-6">
                <div className="relative rounded-[28px] border border-white/5 bg-gradient-to-b from-[#111111] via-[#0c0c0c] to-[#0a0a0a] px-6 py-10 md:px-10">

                    {/* Section Header */}
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-4 mb-8">
                        <div>
                            <p className="text-sm uppercase tracking-[0.3em] text-white/40">Tournaments</p>
                            <h2 className="text-3xl md:text-4xl font-black text-white">
                                <span className="text-[#ff5722]">Tournaments</span>
                            </h2>
                        </div>

                        <Link
                            href="/tournaments"
                            className="px-5 py-2 bg-[#ff5722] text-white font-bold rounded-full shadow-[0_0_20px_rgba(255,87,34,0.45)] hover:scale-105 transition-transform"
                        >
                            View More
                        </Link>
                    </div>

                    {/* Tournaments Grid */}
                    <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {MOCK_TOURNAMENTS.map((tournament, index) => (
                            <motion.article
                                key={tournament.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.1 }}
                                className="group relative rounded-2xl overflow-hidden bg-[#171717] border border-white/10 hover:border-[#ff5722]/60 transition-all duration-300"
                            >
                                {/* Tournament Banner */}
                                <div className="relative h-44 overflow-hidden">
                                    <img
                                        src={tournament.image}
                                        alt={tournament.name}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-transparent" />

                                    <div className="absolute top-4 left-4 flex items-center gap-2">
                                        <span className="inline-flex items-center gap-1 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white">
                                            <span className="h-2 w-2 rounded-full bg-[#ff5722]" />
                                            {tournament.status}
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-5 space-y-4">
                                    <div>
                                        <h3 className="text-lg font-black text-white group-hover:text-[#ff5722] transition-colors">
                                            {tournament.name}
                                        </h3>
                                        <p className="text-xs text-white/50">{tournament.subtitle}</p>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2 text-xs">
                                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-white/70">
                                            <Medal className="h-3.5 w-3.5 text-[#ff5722]" />
                                            {tournament.prize}
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-white/70">
                                            <Trophy className="h-3.5 w-3.5 text-[#ff5722]" />
                                            {tournament.entry}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-xs text-white/60">
                                        <Calendar className="w-4 h-4 text-[#ff5722]" />
                                        {tournament.date}
                                    </div>

                                    <div className="grid grid-cols-2 gap-2 text-xs text-white/60">
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4 text-[#ff5722]" />
                                            <span>{tournament.teamSize} Players / Team</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Trophy className="w-4 h-4 text-[#ff5722]" />
                                            <span>₹{tournament.entryFeePerPlayer} / Player</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4 text-[#ff5722]" />
                                            <span>Total Fee ₹{tournament.totalTeamFee}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Users className="w-4 h-4 text-[#ff5722]" />
                                            <span>{tournament.maxPlayers} Players ({tournament.maxTeams} Teams)</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-white/60">
                                        <div className="flex items-center gap-2">
                                            {tournament.type === 'Team' ? (
                                                <Users className="w-4 h-4 text-[#ff5722]" />
                                            ) : (
                                                <User className="w-4 h-4 text-[#ff5722]" />
                                            )}
                                            <span>Teams Joined: {tournament.joinedTeams}/{tournament.maxTeams}</span>
                                        </div>
                                        <span>{tournament.players}</span>
                                    </div>

                                    <div className="flex items-center justify-end">
                                        <span
                                            className={`h-3 w-3 rounded-full ${tournament.accent === 'green'
                                                ? 'bg-green-500'
                                                : 'bg-[#ff5722]'
                                                }`}
                                        />
                                    </div>
                                </div>
                            </motion.article>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}
