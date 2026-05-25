'use client'

import React, { useState, useRef, useEffect } from 'react'
import { motion, useMotionValue, useTransform, useSpring, AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'

const TESTIMONIALS = [
  {
    id: 1,
    name: 'Deepanshu Kashyap',
    role: 'Valorant Pro',
    prize: '₹4,000',
    quote:
      "Battle Mania changed my gaming career! Professional platform with real rewards. Couldn't ask for more!",
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Deepanshu&backgroundColor=b6e3f4',
    stars: 5,
    accentColor: '#ff3370',
  },
  {
    id: 2,
    name: 'Arjun Mehta',
    role: 'BGMI Champion',
    prize: '₹12,000',
    quote:
      'The tournament system is incredibly smooth. Payouts are instant and the competition is top-notch. Highly recommend!',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arjun&backgroundColor=ffdfbf',
    stars: 5,
    accentColor: '#00c8c8',
  },
  {
    id: 3,
    name: 'Priya Sharma',
    role: 'Free Fire Pro',
    prize: '₹8,500',
    quote:
      'Best esports platform in India! The UI is clean, matches are fair, and rewards are real. Love playing here!',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Priya&backgroundColor=c0aede',
    stars: 5,
    accentColor: '#9b59ff',
  },
  {
    id: 4,
    name: 'Rohit Verma',
    role: 'COD Mobile Elite',
    prize: '₹6,000',
    quote:
      'Joined my first tournament and won within a week. The platform is so user-friendly and the prize pool is massive!',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Rohit&backgroundColor=d1d4f9',
    stars: 5,
    accentColor: '#00cc66',
  },
]

/* ──────────────────────────────────
   3-D Tilt Card with glow border
────────────────────────────────── */
function TestimonialCard({
  testimonial,
  direction,
}: {
  testimonial: (typeof TESTIMONIALS)[0]
  direction: number
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)

  const rotateX = useSpring(useTransform(my, [-80, 80], [14, -14]), { stiffness: 160, damping: 22 })
  const rotateY = useSpring(useTransform(mx, [-80, 80], [-14, 14]), { stiffness: 160, damping: 22 })

  const handleMouse = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect()
    if (!rect) return
    mx.set(e.clientX - rect.left - rect.width / 2)
    my.set(e.clientY - rect.top - rect.height / 2)
  }

  const resetMouse = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <AnimatePresence mode="wait" custom={direction}>
      <motion.div
        key={testimonial.id}
        custom={direction}
        initial={{ opacity: 0, x: direction * 120, rotateY: direction * 30, scale: 0.88 }}
        animate={{ opacity: 1, x: 0, rotateY: 0, scale: 1 }}
        exit={{ opacity: 0, x: direction * -120, rotateY: direction * -30, scale: 0.88 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        style={{ perspective: 1000 }}
        className="w-full max-w-[620px] mx-auto"
      >
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouse}
          onMouseLeave={resetMouse}
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
          }}
          className="relative rounded-2xl p-10 cursor-default overflow-hidden"
        >
          {/* Card background */}
          <div
            className="absolute inset-0 rounded-2xl"
            style={{
              background: 'linear-gradient(135deg, #161616 0%, #0f0f0f 100%)',
              border: `1.5px solid ${testimonial.accentColor}40`,
              boxShadow: `0 0 0 1px ${testimonial.accentColor}15, 0 20px 60px rgba(0,0,0,0.7), 0 0 40px ${testimonial.accentColor}20`,
            }}
          />

          {/* Dynamic shine layer (follows mouse) */}
          <motion.div
            className="absolute inset-0 rounded-2xl pointer-events-none"
            style={{
              background: `radial-gradient(circle at 50% 50%, rgba(255,255,255,0.05) 0%, transparent 60%)`,
              opacity: useTransform(mx, [-80, 0, 80], [0.3, 0.8, 0.3]),
            }}
          />

          {/* Left accent bar */}
          <div
            className="absolute left-0 top-8 bottom-8 w-[3px] rounded-full"
            style={{
              background: `linear-gradient(180deg, transparent, ${testimonial.accentColor}, transparent)`,
              boxShadow: `0 0 12px ${testimonial.accentColor}`,
            }}
          />

          {/* Top accent bar */}
          <div
            className="absolute top-0 left-8 right-8 h-[2px] rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${testimonial.accentColor}60, transparent)`,
            }}
          />

          {/* Content (sits "above" card in 3D space) */}
          <div className="relative" style={{ transform: 'translateZ(20px)' }}>
            {/* Quote icon */}
            <motion.div
              className="text-center mb-5"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span
                className="text-5xl font-black leading-none"
                style={{
                  color: testimonial.accentColor,
                  textShadow: `0 0 20px ${testimonial.accentColor}80`,
                  fontFamily: 'Georgia, serif',
                  transform: 'translateZ(10px)',
                  display: 'inline-block',
                }}
              >
                &quot;
              </span>
            </motion.div>

            {/* Quote text */}
            <p className="text-white/90 text-base leading-relaxed text-center mb-8 max-w-[420px] mx-auto">
              {testimonial.quote}
            </p>

            {/* Avatar */}
            <div className="flex flex-col items-center">
              <motion.div
                className="relative mb-4"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Avatar glow */}
                <div
                  className="absolute inset-0 rounded-full blur-xl opacity-60"
                  style={{ background: testimonial.accentColor, inset: '-8px' }}
                />

                {/* Avatar ring */}
                <div
                  className="w-[72px] h-[72px] rounded-full border-[3px] overflow-hidden relative z-10"
                  style={{
                    borderColor: testimonial.accentColor,
                    boxShadow: `0 0 20px ${testimonial.accentColor}60, 0 4px 12px rgba(0,0,0,0.8)`,
                    background: '#1a1a1a',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </motion.div>

              {/* Name */}
              <h3 className="text-white font-black text-lg tracking-wide">{testimonial.name}</h3>

              {/* Role */}
              <p className="text-gray-500 text-sm mt-0.5 mb-3">{testimonial.role}</p>

              {/* Prize badge */}
              <motion.div
                className="inline-flex items-center px-4 py-1.5 rounded-full font-bold text-sm text-white mb-4"
                style={{
                  background: testimonial.accentColor,
                  boxShadow: `0 0 16px ${testimonial.accentColor}70`,
                }}
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                Won {testimonial.prize}
              </motion.div>

              {/* Stars */}
              <div className="flex gap-1">
                {Array.from({ length: testimonial.stars }).map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.08, type: 'spring', stiffness: 300 }}
                  >
                    <Star
                      size={16}
                      fill="#fbbf24"
                      className="text-yellow-400"
                      style={{ filter: 'drop-shadow(0 0 4px #fbbf24)' }}
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

/* ──────────────────────────────────
   Section Export
────────────────────────────────── */
export function Testimonials() {
  const [current, setCurrent] = useState(0)
  const [direction, setDirection] = useState(1)

  const go = (dir: number) => {
    setDirection(dir)
    setCurrent((prev) => (prev + dir + TESTIMONIALS.length) % TESTIMONIALS.length)
  }

  // Auto-advance
  useEffect(() => {
    const timer = setInterval(() => go(1), 5000)
    return () => clearInterval(timer)
  }, [])

  return (
    <section className="py-24 bg-[#0a0a0a] overflow-hidden relative">
      {/* Ambient background glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(155,89,255,0.06) 0%, transparent 70%)',
        }}
      />

      <div className="container mx-auto px-6 max-w-4xl relative z-10">

        {/* Badge */}
        <div className="flex justify-center mb-6">
          <span className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-[#111] border border-[#222] text-[11px] font-bold tracking-[0.2em] text-gray-400 uppercase">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: '#ff6b00', boxShadow: '0 0 6px #ff6b00' }}
            />
            Testimonials
          </span>
        </div>

        {/* Heading */}
        <motion.h2
          className="text-center text-4xl md:text-5xl font-black text-white mb-4"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
        >
          What{' '}
          <span
            className="text-[#ff6b00]"
            style={{ textShadow: '0 0 30px rgba(255,107,0,0.45)' }}
          >
            Winners
          </span>{' '}
          Are Saying
        </motion.h2>

        {/* Subtitle */}
        <motion.p
          className="text-center text-gray-500 text-base mb-14 max-w-xs mx-auto leading-relaxed"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.12 }}
        >
          Hear from our champion gamers who have won big on Battle Mania
        </motion.p>

        {/* Card + Arrows row */}
        <div className="relative flex items-center justify-center gap-4">
          {/* Left arrow */}
          <button
            onClick={() => go(-1)}
            className="flex-shrink-0 w-10 h-10 rounded-full bg-[#161616] border border-[#2a2a2a] flex items-center justify-center text-gray-400 hover:text-white hover:border-[#ff6b00] hover:shadow-[0_0_16px_rgba(255,107,0,0.4)] transition-all duration-200"
          >
            <ChevronLeft size={18} />
          </button>

          {/* Card */}
          <div className="flex-1 min-h-[380px] flex items-center" style={{ perspective: 1200 }}>
            <TestimonialCard
              testimonial={TESTIMONIALS[current]}
              direction={direction}
            />
          </div>

          {/* Right arrow */}
          <button
            onClick={() => go(1)}
            className="flex-shrink-0 w-10 h-10 rounded-full bg-[#161616] border border-[#2a2a2a] flex items-center justify-center text-gray-400 hover:text-white hover:border-[#ff6b00] hover:shadow-[0_0_16px_rgba(255,107,0,0.4)] transition-all duration-200"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Dot indicators */}
        <div className="flex justify-center gap-2 mt-8">
          {TESTIMONIALS.map((t, i) => (
            <button
              key={t.id}
              onClick={() => { setDirection(i > current ? 1 : -1); setCurrent(i) }}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === current ? 28 : 8,
                height: 8,
                background: i === current ? TESTIMONIALS[current].accentColor : '#333',
                boxShadow: i === current ? `0 0 10px ${TESTIMONIALS[current].accentColor}` : 'none',
              }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
