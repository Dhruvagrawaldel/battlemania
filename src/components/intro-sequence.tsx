'use client'

import React, { useState, useEffect, useRef } from 'react'
import dynamic from 'next/dynamic'
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false })
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronRight, SkipForward, VolumeX } from 'lucide-react'

// Video IDs
const VIDEO_IDS = [
    'DBwxkQJNitw',
    'bH1lHCirCGI',
    'iJH4iFr4N8w'
]

export function IntroSequence({ onComplete }: { onComplete: () => void }) {
    const [currentVideoIndex, setCurrentVideoIndex] = useState(0)
    const [isPlaying, setIsPlaying] = useState(false)
    const [hasStarted, setHasStarted] = useState(false)
    const [isMuted, setIsMuted] = useState(true)

    // Handlers
    const handleNext = () => {
        // Pause first to avoid "Aborted" error when unmounting playing video
        setIsPlaying(false)
        setTimeout(() => {
            if (currentVideoIndex < VIDEO_IDS.length - 1) {
                setCurrentVideoIndex(prev => prev + 1)
            } else {
                handleComplete()
            }
        }, 500)
    }

    // Resume playing when index changes (after the pause)
    useEffect(() => {
        if (hasStarted) {
            // Small delay to ensure new player is mounted
            const timer = setTimeout(() => {
                setIsPlaying(true)
            }, 600) // slightly longer than the exit animation potentially
            return () => clearTimeout(timer)
        }
    }, [currentVideoIndex, hasStarted])

    const handleComplete = () => {
        setIsPlaying(false)
        onComplete()
    }

    const handleStart = () => {
        setHasStarted(true)
        setIsPlaying(true)
        setIsMuted(false)
    }

    // Auto-play next when video ends
    const handleVideoEnded = () => {
        handleNext()
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.5, filter: 'blur(10px)' }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden perspective-[1000px]"
        >
            {/* Background Ambience - Cyberpunk Grid */}
            <div className="absolute inset-0 z-0 pointer-events-none opacity-30">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/20 via-black to-black" />
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: 'linear-gradient(rgba(0, 255, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 255, 255, 0.1) 1px, transparent 1px)',
                        backgroundSize: '50px 50px',
                        perspective: '500px',
                        transform: 'rotateX(60deg) translateY(-100px) scale(2)',
                        maskImage: 'linear-gradient(to bottom, transparent, black)'
                    }}
                />
            </div>

            {/* Start Button Overlay (Initially visible to enable sound) */}
            {!hasStarted && (
                <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
                    <motion.button
                        whileHover={{ scale: 1.1, boxShadow: "0 0 30px rgba(0, 255, 255, 0.6)" }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleStart}
                        className="px-12 py-6 bg-transparent border-2 border-cyan-400 text-cyan-400 text-2xl font-black uppercase tracking-[0.3em] relative overflow-hidden group"
                    >
                        <span className="relative z-10 drop-shadow-[0_0_10px_rgba(0,255,255,0.8)]">Enter Battle Mania</span>
                        <div className="absolute inset-0 bg-cyan-400/20 transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300" />
                    </motion.button>
                    <p className="mt-6 text-gray-400 text-sm tracking-widest uppercase animate-pulse">
                        Experience the Intensity
                    </p>
                </div>
            )}

            {/* Main Video Container with 3D Transitions */}
            <div className="relative w-full h-full max-w-[1920px] max-h-[1080px] aspect-video perspective-[2000px]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentVideoIndex}
                        initial={{ opacity: 0, rotateY: 90, scale: 0.8 }}
                        animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                        exit={{ opacity: 0, rotateY: -90, scale: 0.8 }}
                        transition={{ type: "spring", stiffness: 100, damping: 20 }}
                        className="absolute inset-0 w-full h-full bg-black shadow-[0_0_100px_rgba(0,0,0,0.8)]"
                        style={{ transformStyle: 'preserve-3d' }}
                    >
                        <ReactPlayer
                            url={`https://www.youtube.com/watch?v=${VIDEO_IDS[currentVideoIndex]}`}
                            playing={hasStarted && isPlaying}
                            controls={false}
                            width="100%"
                            height="100%"
                            muted={isMuted} // Start muted if needed, but we try unmuted after click
                            onEnded={handleVideoEnded}
                            onError={() => {/* Suppress player errors during unmount */ }}
                            config={{
                                youtube: {
                                    // @ts-ignore - types definitions might be mismatching but playerVars is correct for regular ReactPlayer
                                    playerVars: {
                                        showinfo: 0,
                                        controls: 0,
                                        modestbranding: 1,
                                        rel: 0,
                                        fs: 0,
                                        iv_load_policy: 3
                                    }
                                }
                            }}
                            style={{ pointerEvents: 'none' }} // Prevent interaction with iframe directly
                        />

                        {/* Vignette Overlay for cinematic feel */}
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,black_100%)] z-10 pointer-events-none opacity-40 mix-blend-overlay" />
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* UI Controls - Only visible after start */}
            {hasStarted && (
                <>
                    {/* Skip Button - Top Right */}
                    <motion.button
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ scale: 1.05, textShadow: "0 0 10px rgba(255,255,255,0.8)" }}
                        onClick={handleComplete}
                        className="absolute top-8 right-8 z-[60] flex items-center gap-2 text-white/50 hover:text-white font-bold uppercase tracking-widest text-sm group transition-colors"
                    >
                        <span className="group-hover:text-cyan-400 transition-colors">Skip Intro</span>
                        <SkipForward className="w-4 h-4 group-hover:text-cyan-400 transition-colors" />
                        <div className="absolute bottom-[-4px] left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                    </motion.button>

                    {/* Bottom Controls Area */}
                    <div className="absolute bottom-12 left-0 right-0 z-[60] px-12 flex justify-between items-end">

                        {/* Progress Indicators */}
                        <div className="flex gap-4 items-center">
                            {VIDEO_IDS.map((_, idx) => (
                                <div key={idx} className="flex flex-col items-center gap-2">
                                    <div className={`text-[10px] font-mono font-bold ${idx === currentVideoIndex ? 'text-cyan-400' : 'text-gray-600'}`}>
                                        0{idx + 1}
                                    </div>
                                    <motion.div
                                        className={`h-1 w-16 rounded-full ${idx < currentVideoIndex ? 'bg-cyan-600' : idx === currentVideoIndex ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]' : 'bg-gray-800'}`}
                                        layoutId={`progress-${idx}`}
                                    >
                                        {idx === currentVideoIndex && (
                                            <motion.div
                                                className="h-full bg-white/50 w-full"
                                                initial={{ width: "0%" }}
                                                animate={{ width: "100%" }}
                                                transition={{ duration: 15, ease: "linear" }} // Approx duration
                                            />
                                        )}
                                    </motion.div>
                                </div>
                            ))}
                        </div>

                        {/* Next Button */}
                        <motion.button
                            whileHover={{ scale: 1.05, x: 5 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleNext}
                            className="group relative flex items-center gap-4 px-8 py-3 bg-black/40 backdrop-blur-md border border-white/10 hover:border-cyan-400/50 rounded-sm overflow-hidden transition-all"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-cyan-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <span className="relative z-10 text-gray-300 group-hover:text-cyan-400 font-bold uppercase tracking-wider text-sm transition-colors">
                                Next Sequence
                            </span>
                            <ChevronRight className="relative z-10 w-5 h-5 text-cyan-500 group-hover:translate-x-1 transition-transform" />
                        </motion.button>
                    </div>
                </>
            )}
        </motion.div>
    )
}
