'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Trophy, TrendingUp } from 'lucide-react'

const MOCK_WINNERS = [
    { id: 1, name: 'ShadowKing', prize: '$2,500', avatar: '🎮', game: 'Valorant' },
    { id: 2, name: 'NeonStrike', prize: '$1,800', avatar: '⚡', game: 'BGMI' },
    { id: 3, name: 'PhantomAce', prize: '$1,200', avatar: '👑', game: 'COD' },
    { id: 4, name: 'BlazeFury', prize: '$950', avatar: '🔥', game: 'Free Fire' },
    { id: 5, name: 'IceViper', prize: '$750', avatar: '❄️', game: 'Valorant' },
]

export function LastWinners() {
    return (
        <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="bg-[#2a2a2a] rounded-2xl border-2 border-[#ff5722]/30 p-6 shadow-[0_0_30px_rgba(255,87,34,0.15)] sticky top-24"
        >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-[#ff5722]" />
                    Last Winners
                </h3>
                <div className="w-2 h-2 rounded-full bg-[#ff5722] animate-pulse" />
            </div>

            {/* Winners List */}
            <div className="space-y-3 mb-6">
                {MOCK_WINNERS.map((winner, index) => (
                    <motion.div
                        key={winner.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-center gap-3 p-3 bg-[#1a1a1a] rounded-lg hover:bg-[#1a1a1a]/80 transition-all group cursor-pointer border border-transparent hover:border-[#ff5722]/20"
                    >
                        {/* Avatar */}
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center text-2xl shadow-lg">
                            {winner.avatar}
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                            <p className="font-bold text-white text-sm truncate group-hover:text-[#ff5722] transition-colors">
                                {winner.name}
                            </p>
                            <p className="text-xs text-gray-500">{winner.game}</p>
                        </div>

                        {/* Prize */}
                        <div className="text-right">
                            <p className="font-black text-[#ff5722] text-sm">{winner.prize}</p>
                            <p className="text-[10px] text-gray-600">Prize</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Active Players Counter */}
            <div className="pt-4 border-t border-[#3a3a3a]">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#ff5722]" />
                        <span className="text-sm text-gray-400">Active Players</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-2xl font-black text-white">12,847</span>
                        <div className="flex flex-col">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                            <span className="text-[10px] text-green-500">LIVE</span>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    )
}
