'use client'

import React, { useRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star, MapPin, Users } from 'lucide-react'

const MOCK_PLAYERS = [
    { id: 1, username: 'ShadowKing', avatar: '🎮', score: 4.9, rank: '#1', region: 'Asia', team: 'Phoenix' },
    { id: 2, username: 'NeonStrike', avatar: '⚡', score: 4.8, rank: '#2', region: 'EU', team: 'Vortex' },
    { id: 3, username: 'PhantomAce', avatar: '👑', score: 4.7, rank: '#3', region: 'NA', team: 'Titans' },
    { id: 4, username: 'BlazeFury', avatar: '🔥', score: 4.6, rank: '#4', region: 'Asia', team: 'Storm' },
    { id: 5, username: 'IceViper', avatar: '❄️', score: 4.5, rank: '#5', region: 'SA', team: 'Frost' },
]

export function TopPlayers() {
    const scrollRef = useRef<HTMLDivElement>(null)

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const scrollAmount = 320
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            })
        }
    }

    return (
        <section className="py-16 bg-gradient-to-b from-[#1a1a1a] to-[#0d0d0d]">
            <div className="container mx-auto px-4 lg:px-6">
                {/* Section Header */}
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl md:text-4xl font-black text-white">
                        Top <span className="text-[#ff5722]">Players</span>
                    </h2>

                    {/* Navigation Arrows */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => scroll('left')}
                            className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center hover:scale-110 transition-transform shadow-lg hover:shadow-[0_0_20px_rgba(255,87,34,0.5)]"
                        >
                            <ChevronLeft className="w-6 h-6 text-white" />
                        </button>
                        <button
                            onClick={() => scroll('right')}
                            className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center hover:scale-110 transition-transform shadow-lg hover:shadow-[0_0_20px_rgba(255,87,34,0.5)]"
                        >
                            <ChevronRight className="w-6 h-6 text-white" />
                        </button>
                    </div>
                </div>

                {/* Players Carousel */}
                <div
                    ref={scrollRef}
                    className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {MOCK_PLAYERS.map((player, index) => (
                        <motion.div
                            key={player.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative flex-shrink-0 w-[300px] bg-[#2a2a2a] rounded-2xl p-6 border-2 border-[#3a3a3a] hover:border-[#ff5722] transition-all duration-300 cursor-pointer hover:shadow-[0_0_30px_rgba(255,87,34,0.3)]"
                        >
                            {/* Rank Badge */}
                            <div className="absolute -top-3 -right-3 w-12 h-12 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center font-black text-white shadow-lg">
                                {player.rank}
                            </div>

                            {/* Avatar */}
                            <div className="flex flex-col items-center mb-4">
                                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center text-5xl mb-3 shadow-xl group-hover:scale-110 transition-transform">
                                    {player.avatar}
                                </div>
                                <h3 className="text-xl font-black text-white group-hover:text-[#ff5722] transition-colors">
                                    {player.username}
                                </h3>
                            </div>

                            {/* Score */}
                            <div className="flex items-center justify-center gap-2 mb-4 pb-4 border-b border-[#3a3a3a]">
                                <div className="flex items-center gap-1">
                                    {[...Array(5)].map((_, i) => (
                                        <Star
                                            key={i}
                                            className={`w-4 h-4 ${i < Math.floor(player.score) ? 'text-[#ff5722] fill-[#ff5722]' : 'text-gray-600'}`}
                                        />
                                    ))}
                                </div>
                                <span className="text-lg font-bold text-white">{player.score}</span>
                            </div>

                            {/* Details */}
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-gray-400">
                                        <MapPin className="w-4 h-4 text-[#ff5722]" />
                                        <span>Region</span>
                                    </div>
                                    <span className="font-bold text-white">{player.region}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-gray-400">
                                        <Users className="w-4 h-4 text-[#ff5722]" />
                                        <span>Team</span>
                                    </div>
                                    <span className="font-bold text-white">{player.team}</span>
                                </div>
                            </div>

                            {/* Glow Effect */}
                            <div className="absolute inset-0 bg-gradient-to-t from-[#ff5722]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl pointer-events-none" />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
