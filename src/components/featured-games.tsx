'use client'

import React, { useRef } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Heart, Eye } from 'lucide-react'

const MOCK_GAMES = [
    { id: 1, title: 'Valorant', image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&h=250&fit=crop', likes: '24K', views: '1.2M', color: '#ff4655' },
    { id: 2, title: 'BGMI', image: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?w=400&h=250&fit=crop', likes: '31K', views: '2.1M', color: '#ff9100' },
    { id: 3, title: 'Free Fire', image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=400&h=250&fit=crop', likes: '18K', views: '890K', color: '#ff5722' },
    { id: 4, title: 'COD Mobile', image: 'https://images.unsplash.com/photo-1552820728-8b83bb6b773f?w=400&h=250&fit=crop', likes: '22K', views: '1.5M', color: '#00ff88' },
    { id: 5, title: 'Apex Legends', image: 'https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?w=400&h=250&fit=crop', likes: '27K', views: '1.8M', color: '#da291c' },
]

export function FeaturedGames() {
    const scrollRef = useRef<HTMLDivElement>(null)

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const scrollAmount = 350
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            })
        }
    }

    return (
        <section className="py-16 bg-[#1a1a1a]">
            <div className="container mx-auto px-4 lg:px-6">
                {/* Section Header */}
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-3xl md:text-4xl font-black text-white">
                        Featured <span className="text-[#ff5722]">Games</span>
                    </h2>

                    {/* Navigation Arrows */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => scroll('left')}
                            className="w-10 h-10 rounded-full bg-[#2a2a2a] border border-[#3a3a3a] flex items-center justify-center hover:border-[#ff5722] hover:bg-[#ff5722]/10 transition-all group"
                        >
                            <ChevronLeft className="w-5 h-5 text-gray-400 group-hover:text-[#ff5722]" />
                        </button>
                        <button
                            onClick={() => scroll('right')}
                            className="w-10 h-10 rounded-full bg-[#2a2a2a] border border-[#3a3a3a] flex items-center justify-center hover:border-[#ff5722] hover:bg-[#ff5722]/10 transition-all group"
                        >
                            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-[#ff5722]" />
                        </button>
                    </div>
                </div>

                {/* Games Carousel */}
                <div
                    ref={scrollRef}
                    className="flex gap-6 overflow-x-auto scrollbar-hide scroll-smooth pb-4"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {MOCK_GAMES.map((game, index) => (
                        <motion.div
                            key={game.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="group relative flex-shrink-0 w-[320px] h-[200px] rounded-xl overflow-hidden cursor-pointer"
                        >
                            {/* Game Image */}
                            <img
                                src={game.image}
                                alt={game.title}
                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                            />

                            {/* Gradient Overlay */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                            {/* Neon Border Effect */}
                            <div
                                className="absolute inset-0 border-2 border-transparent group-hover:border-[#ff5722] transition-all duration-300"
                                style={{ boxShadow: '0 0 20px rgba(255, 87, 34, 0)' }}
                            />
                            <div className="absolute inset-0 group-hover:shadow-[inset_0_0_30px_rgba(255,87,34,0.3)] transition-all duration-300" />

                            {/* Content */}
                            <div className="absolute bottom-0 left-0 right-0 p-4">
                                <h3 className="text-xl font-black text-white mb-2 group-hover:text-[#ff5722] transition-colors">
                                    {game.title}
                                </h3>

                                {/* Stats */}
                                <div className="flex items-center gap-4 text-sm">
                                    <div className="flex items-center gap-1 text-gray-400 group-hover:text-white transition-colors">
                                        <Heart className="w-4 h-4" />
                                        <span>{game.likes}</span>
                                    </div>
                                    <div className="flex items-center gap-1 text-gray-400 group-hover:text-white transition-colors">
                                        <Eye className="w-4 h-4" />
                                        <span>{game.views}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Glow Effect on Hover */}
                            <div className="absolute -inset-1 bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300 -z-10" />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
