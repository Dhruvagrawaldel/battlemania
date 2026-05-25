'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause } from 'lucide-react'

export function VideoSection() {
    const [isPlaying, setIsPlaying] = useState(false)

    // Ghost Badass MW2 Edit [4K] - Using the video from the screenshot
    const videoId = "EfTfvI9kbAg" 

    return (
        <section className="relative w-full py-24 bg-[#0d0d0d] overflow-hidden flex items-center justify-center">
            
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-gradient-to-r from-[#ff6b00]/10 to-[#ff3300]/10 rounded-full blur-[120px] pointer-events-none" />

            <div className="w-full px-4 md:px-8 relative z-10 max-w-7xl mx-auto">
                <div className="text-center mb-12">
                    <motion.h2 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                        className="text-3xl md:text-5xl font-black text-white mb-4 uppercase tracking-tighter"
                    >
                        YOU MAY LOSE. <span className="text-[#ff6b00]">YOU WILL RISE.</span>
                    </motion.h2>
                    <motion.p 
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6, delay: 0.1 }}
                        className="text-gray-400 text-sm md:text-base max-w-2xl mx-auto uppercase tracking-widest font-medium"
                    >
                        Every defeat fuels your comeback—this is where champions are made.
                    </motion.p>
                </div>

                {/* Video Container */}
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="relative w-full rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(255,107,0,0.15)] border border-white/5 bg-black group"
                >
                    <div className="aspect-video relative overflow-hidden">
                        {isPlaying ? (
                            <div className="absolute inset-0 w-full h-full">
                                <iframe 
                                    width="100%" 
                                    height="100%" 
                                    src={`https://www.youtube.com/embed/${videoId}?autoplay=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&showinfo=0`} 
                                    title="YouTube video player" 
                                    frameBorder="0" 
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                                    allowFullScreen
                                    className="absolute top-0 left-0 w-full h-full scale-[1.01]"
                                ></iframe>
                                
                                {/* Overlay to block interaction with YouTube controls and provide custom ones */}
                                <div 
                                    className="absolute inset-0 z-10 cursor-pointer"
                                    onClick={() => setIsPlaying(false)}
                                >
                                    {/* Subtle Pause Icon on Hover */}
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/10">
                                        <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
                                            <Pause className="w-6 h-6 text-white fill-white" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div 
                                className="absolute inset-0 cursor-pointer group"
                                onClick={() => setIsPlaying(true)}
                            >
                                {/* Thumbnail Image */}
                                <img 
                                    src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
                                    alt="Video Thumbnail"
                                    loading="lazy"
                                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700 brightness-[0.8]"
                                />
                                
                                {/* Overlay Play Button */}
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <motion.button 
                                        whileHover={{ scale: 1.1 }}
                                        whileTap={{ scale: 0.9 }}
                                        className="w-24 h-24 rounded-full bg-[#ff6b00] flex items-center justify-center shadow-[0_0_40px_rgba(255,107,0,0.6)] border border-white/20"
                                    >
                                        <Play className="w-10 h-10 text-white fill-white ml-2" />
                                    </motion.button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Decorative Elements */}
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#ff6b00] to-transparent opacity-50 z-30" />
                    <div className="absolute bottom-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#ff6b00] to-transparent opacity-50 z-30" />
                </motion.div>
            </div>
        </section>
    )
}
