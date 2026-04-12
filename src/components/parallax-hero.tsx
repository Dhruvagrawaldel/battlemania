'use client'

import React, { useRef, useState, useEffect } from 'react'
import { motion, useScroll, useTransform, useSpring } from 'framer-motion'
import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import dynamic from 'next/dynamic'

const ReactPlayer = dynamic(() => import('react-player'), { ssr: false })

export function ParallaxHero() {
    const containerRef = useRef<HTMLDivElement>(null)
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
    const [isMounted, setIsMounted] = useState(false)

    useEffect(() => {
        setIsMounted(true)
    }, [])

    const handleMouseMove = (e: React.MouseEvent) => {
        const { clientX, clientY } = e
        const { innerWidth, innerHeight } = window
        const x = (clientX / innerWidth - 0.5) * 20
        const y = (clientY / innerHeight - 0.5) * 20
        setMousePosition({ x, y })
    }

    return (
        <section
            ref={containerRef}
            onMouseMove={handleMouseMove}
            className="relative min-h-[100vh] flex flex-col items-center justify-center overflow-hidden bg-[#0a0a1a] perspective-1000"
        >
            {/* --- Background --- */}
            <div className="absolute inset-0 bg-[#050510]">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,#4f46e5_0%,transparent_50%)] opacity-20" />
                <div className="absolute top-0 left-0 right-0 h-[500px] bg-gradient-to-b from-[#7c3aed]/20 to-transparent" />
                {/* Tech Grid */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(79,70,229,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(79,70,229,0.1)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]" />
            </div>

            {/* --- Central Content --- */}
            <div className="container mx-auto px-4 relative z-20 flex flex-col items-center justify-center h-full text-center">

                {/* Main Title */}
                <motion.div
                    initial={{ opacity: 0, y: -50 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                    className="relative z-30 mb-8"
                >
                    <h1 className="text-6xl md:text-9xl font-black text-white tracking-tighter uppercase drop-shadow-[0_0_25px_rgba(79,70,229,0.5)]">
                        GAMING
                        <br />
                        <span className="bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400">EVENT</span>
                    </h1>
                </motion.div>

                {/* Character - Left (Omen style / Blue Skeleton) */}
                <motion.div
                    initial={{ opacity: 0, x: -100 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="absolute left-0 bottom-0 md:left-[5%] md:bottom-[-5%] w-[400px] md:w-[600px] z-10 pointer-events-none hidden md:block"
                    style={{ x: mousePosition.x * -2, y: mousePosition.y * -2 }}
                >
                    <img
                        src="https://static.wikia.nocookie.net/valorant/images/e/e0/Omen_artwork.png"
                        alt="Character Left"
                        className="w-full h-full object-contain drop-shadow-[0_0_50px_rgba(6,182,212,0.3)] filter hue-rotate-15 contrast-125"
                    />
                </motion.div>

                {/* Character - Right (Jett style / White Ninja) */}
                <motion.div
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1, delay: 0.2 }}
                    className="absolute right-0 bottom-0 md:right-[5%] md:bottom-[-5%] w-[400px] md:w-[600px] z-10 pointer-events-none hidden md:block"
                    style={{ x: mousePosition.x * 2, y: mousePosition.y * 2 }}
                >
                    <img
                        src="https://static.wikia.nocookie.net/valorant/images/3/35/Jett_artwork.png"
                        alt="Character Right"
                        className="w-full h-full object-contain drop-shadow-[0_0_50px_rgba(124,58,237,0.3)] filter contrast-125"
                    />
                </motion.div>

                {/* Center Card - "Join the Big Tournament" */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 50 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                    className="relative z-20 mt-12 md:mt-32 w-full max-w-4xl"
                >
                    <div className="relative bg-[#0a0a1a]/80 backdrop-blur-md border border-[#4F46E5]/30 p-8 md:p-12 rounded-3xl overflow-hidden group">
                        {/* Glow Effects */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-[#4F46E5] to-transparent shadow-[0_0_20px_#4F46E5]" />
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-gradient-to-r from-transparent via-[#7c3aed] to-transparent shadow-[0_0_20px_#7c3aed]" />

                        {/* Tech Corners */}
                        <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-[#06b6d4]" />
                        <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-[#06b6d4]" />
                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-[#7c3aed]" />
                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-[#7c3aed]" />

                        <h2 className="text-3xl md:text-5xl font-bold text-white mb-6 font-sans">
                            Join the <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#06b6d4] to-[#4F46E5]">Big Tournament</span>
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto mb-8 text-sm md:text-base leading-relaxed">
                            Li Europan lingues es membres del sam familie. Lor separat existentie es un
                            myth. Por scientie, musica, sport etc, litot Europa usa li sam vocabular.
                        </p>

                        <div className="flex justify-center">
                            <Link href="/tournaments" className="relative px-10 py-4 bg-gradient-to-r from-[#4F46E5] to-[#7c3aed] text-white font-bold uppercase tracking-wider rounded-full hover:scale-105 transition-transform duration-300 shadow-[0_0_30px_rgba(79,70,229,0.4)] hover:shadow-[0_0_50px_rgba(79,70,229,0.6)] flex items-center gap-2">
                                Join Now <ChevronRight className="w-5 h-5" />
                            </Link>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Bottom Fade */}
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#050510] to-transparent z-10" />
        </section>
    )
}
