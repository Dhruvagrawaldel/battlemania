'use client'

import { useState, useEffect } from 'react'
import { IntroSequence } from './intro-sequence'
import { motion, AnimatePresence } from 'framer-motion'

export function IntroManager({ children }: { children: React.ReactNode }) {
    const [introComplete, setIntroComplete] = useState(false)
    const [mounted, setMounted] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    return (
        <>
            <AnimatePresence>
                {!introComplete && (
                    <IntroSequence onComplete={() => setIntroComplete(true)} />
                )}
            </AnimatePresence>
            <motion.div
                initial={{ scale: 1.1, opacity: 0, filter: 'blur(20px)' }}
                animate={introComplete ? { scale: 1, opacity: 1, filter: 'blur(0px)' } : {}}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
                style={{ height: introComplete ? 'auto' : '100vh', overflow: introComplete ? 'visible' : 'hidden' }}
            >
                {children}
            </motion.div>
        </>
    )
}
