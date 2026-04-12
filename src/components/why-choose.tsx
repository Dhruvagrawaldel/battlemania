'use client'

import React, { useRef } from 'react'
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion'
import { Trophy, Gift, Gamepad2, BarChart3, Shield, Zap } from 'lucide-react'

const FEATURES = [
  {
    title: 'Play & Win',
    description: 'Compete in multiple game modes and tournaments to showcase your skills and win amazing prizes.',
    color: '#ff6b00',
    icon: Trophy,
    floatDelay: 0,
  },
  {
    title: 'Daily Rewards',
    description: 'Log in daily to claim exclusive rewards, bonuses, and special tournament entries.',
    color: '#00c8c8',
    icon: Gift,
    floatDelay: 0.4,
  },
  {
    title: 'Multiple Games',
    description: 'Play your favorite games including BGMI, Free Fire, Valorant, and Call of Duty.',
    color: '#9b59ff',
    icon: Gamepad2,
    floatDelay: 0.8,
  },
  {
    title: 'Real-Time Stats',
    description: 'Track your performance with detailed stats, match history, and analytics to improve your game.',
    color: '#00c8c8',
    icon: BarChart3,
    floatDelay: 0.2,
  },
  {
    title: 'Secure Platform',
    description: 'Your data and transactions are protected with bank-level security and encryption.',
    color: '#ff3370',
    icon: Shield,
    floatDelay: 0.6,
  },
  {
    title: 'Instant Payout',
    description: 'Get your winnings instantly with our fast and reliable payment system.',
    color: '#00c8c8',
    icon: Zap,
    floatDelay: 1.0,
  },
]

function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof FEATURES)[0]
  index: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  // Raw mouse position relative to card centre
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  const rotateX = useSpring(useTransform(mouseY, [-80, 80], [16, -16]), {
    stiffness: 220,
    damping: 26,
  })
  const rotateY = useSpring(useTransform(mouseX, [-80, 80], [-16, 16]), {
    stiffness: 220,
    damping: 26,
  })

  // Shine opacity reacts to distance from centre
  const shineOpacity = useSpring(
    useTransform(mouseX, [-80, 0, 80], [0.12, 0, 0.12]),
    { stiffness: 200, damping: 30 }
  )

  const onMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect()
    if (!rect) return
    mouseX.set(e.clientX - rect.left - rect.width / 2)
    mouseY.set(e.clientY - rect.top - rect.height / 2)
  }

  const onMouseLeave = () => {
    mouseX.set(0)
    mouseY.set(0)
  }

  const Icon = feature.icon

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{
        duration: 0.7,
        delay: index * 0.1,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: 800 }}
      className="group"
    >
      {/* Float bob wrapper */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{
          duration: 4 + feature.floatDelay,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: feature.floatDelay,
        }}
      >
      <motion.div
        ref={ref}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="relative h-full rounded-2xl cursor-default"
      >
        {/* ── Card base ── */}
        <div
          className="absolute inset-0 rounded-2xl"
          style={{
            background: 'linear-gradient(145deg, #141414, #0a0a0a)',
            border: `1.5px solid ${feature.color}30`,
            boxShadow: `0 0 0 0 ${feature.color}00`,
          }}
        />

        {/* ── Hover border glow ── */}
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
          style={{
            boxShadow: `0 0 28px -4px ${feature.color}60, inset 0 0 20px 0 ${feature.color}10`,
            border: `1.5px solid ${feature.color}70`,
          }}
        />

        {/* ── Top radial glow (colour bleeds in from top) ── */}
        <div
          className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 50% -20%, ${feature.color}22 0%, transparent 65%)`,
          }}
        />

        {/* ── Holographic roving shine ── */}
        <motion.div
          className="absolute inset-0 rounded-2xl pointer-events-none"
          style={{
            background: 'radial-gradient(circle at 40% 30%, rgba(255,255,255,0.08) 0%, transparent 55%)',
            opacity: shineOpacity,
          }}
        />

        {/* ── Content (lifted forward in Z) ── */}
        <div
          className="relative p-7 pt-8"
          style={{ transform: 'translateZ(30px)', transformStyle: 'preserve-3d' }}
        >
          {/* L-bracket corner */}
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            className="absolute top-5 left-5"
            style={{ filter: `drop-shadow(0 0 6px ${feature.color})` }}
          >
            <path
              d="M2 12 L2 2 L12 2"
              stroke={feature.color}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Icon — floats the highest */}
          <motion.div
            className="mb-5 mt-2 flex items-center justify-start"
            style={{ transform: 'translateZ(20px)' }}
            animate={{ rotateY: [0, 10, -10, 0] }}
            transition={{
              duration: 5 + feature.floatDelay,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: feature.floatDelay + 1,
            }}
          >
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{
                background: `linear-gradient(135deg, ${feature.color}25, ${feature.color}10)`,
                border: `1px solid ${feature.color}40`,
                boxShadow: `0 4px 20px ${feature.color}30, inset 0 1px 0 rgba(255,255,255,0.06)`,
              }}
            >
              <Icon
                size={22}
                style={{
                  color: feature.color,
                  filter: `drop-shadow(0 0 8px ${feature.color})`,
                }}
              />
            </div>
          </motion.div>

          {/* Title */}
          <h3
            className="font-bold text-[17px] mb-2.5 text-white group-hover:transition-colors duration-300"
            style={{ transform: 'translateZ(10px)' }}
          >
            {feature.title}
          </h3>

          {/* Description */}
          <p
            className="text-gray-500 text-sm leading-relaxed group-hover:text-gray-400 transition-colors duration-300"
            style={{ transform: 'translateZ(6px)' }}
          >
            {feature.description}
          </p>

          {/* Animated bottom bar */}
          <motion.div
            className="absolute bottom-0 left-6 right-6 h-[1.5px] rounded-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${feature.color}, transparent)`,
              scaleX: 0,
              transformOrigin: 'center',
            }}
            whileHover={{ scaleX: 1 }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </motion.div>
      </motion.div>
    </motion.div>
  )
}

export function WhyChoose() {
  return (
    <section
      className="py-24 bg-[#0d0d0d] overflow-hidden relative"
    >
      {/* Background ambient glows */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-[120px] opacity-[0.04]"
          style={{ background: '#ff6b00' }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full blur-[120px] opacity-[0.04]"
          style={{ background: '#9b59ff' }}
        />
      </div>

      <div className="container mx-auto px-6 max-w-6xl relative z-10">

        {/* Badge */}
        <motion.div
          className="flex justify-center mb-7"
          initial={{ opacity: 0, y: -10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <span className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-[#111] border border-[#222] text-[11px] font-bold tracking-[0.22em] text-gray-400 uppercase">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: '#ff6b00', boxShadow: '0 0 8px #ff6b00' }}
            />
            Features
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h2
          className="text-center text-4xl md:text-5xl font-black text-white mb-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.05 }}
        >
          Why Choose{' '}
          <span
            className="text-[#ff6b00]"
            style={{ textShadow: '0 0 40px rgba(255,107,0,0.5)' }}
          >
            Battle Mania
          </span>
        </motion.h2>

        {/* Subtitle */}
        <motion.p
          className="text-center text-gray-500 text-base mb-16"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
        >
          The ultimate competitive gaming platform built for Indian esports
        </motion.p>

        {/* Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          style={{ perspective: 1600 }}
        >
          {FEATURES.map((feature, i) => (
            <FeatureCard key={feature.title} feature={feature} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}
