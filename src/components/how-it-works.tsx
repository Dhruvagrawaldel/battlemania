'use client'

import React, { useRef } from 'react'
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion'
import { User, Trophy, CreditCard, Gamepad2, Gift } from 'lucide-react'

const STEPS = [
  {
    number: '01',
    icon: User,
    title: 'Create Account',
    description:
      'Sign up for free and verify your profile to get started with competitive gaming.',
    badgeColor: '#ff6b00',
    glowColor: 'rgba(255,107,0,0.55)',
    ringColor: '#ff6b00',
  },
  {
    number: '02',
    icon: Trophy,
    title: 'Choose Tournament',
    description:
      'Browse available tournaments for your favorite games and select your preferred match type.',
    badgeColor: '#00c8c8',
    glowColor: 'rgba(0,200,200,0.55)',
    ringColor: '#00c8c8',
  },
  {
    number: '03',
    icon: CreditCard,
    title: 'Pay Entry Fee',
    description:
      'Secure payment processing with multiple payment options including UPI, cards, and wallets.',
    badgeColor: '#9b59ff',
    glowColor: 'rgba(155,89,255,0.55)',
    ringColor: '#9b59ff',
  },
  {
    number: '04',
    icon: Gamepad2,
    title: 'Play & Win',
    description:
      'Join the match, showcase your skills, and compete with players from across the country.',
    badgeColor: '#00cc66',
    glowColor: 'rgba(0,204,102,0.55)',
    ringColor: '#00cc66',
  },
  {
    number: '05',
    icon: Gift,
    title: 'Claim Rewards',
    description:
      'Winners receive instant payouts directly to their registered bank accounts or digital wallets.',
    badgeColor: '#ff3370',
    glowColor: 'rgba(255,51,112,0.55)',
    ringColor: '#ff3370',
  },
]

/* ──────────────────────────────────────────
   3-D Tilt + Float Step Card
────────────────────────────────────────── */
function StepCard({
  step,
  index,
}: {
  step: (typeof STEPS)[0]
  index: number
}) {
  const cardRef = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)

  const rotateX = useSpring(useTransform(my, [-60, 60], [20, -20]), {
    stiffness: 180,
    damping: 20,
  })
  const rotateY = useSpring(useTransform(mx, [-60, 60], [-20, 20]), {
    stiffness: 180,
    damping: 20,
  })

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

  const Icon = step.icon

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouse}
      onMouseLeave={resetMouse}
      style={{
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
      }}
      initial={{ opacity: 0, y: 60, scale: 0.85 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.65, delay: index * 0.13, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center text-center select-none"
    >
      {/* ── Floating circle wrapper ── */}
      <motion.div
        animate={{ y: [0, -10, 0] }}
        transition={{
          duration: 3.2 + index * 0.35,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative mb-8"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {/* Outer blur glow */}
        <div
          className="absolute rounded-full blur-2xl opacity-40"
          style={{
            inset: '-18px',
            background: step.glowColor,
          }}
        />

        {/* Dashed outer ring */}
        <div
          className="absolute rounded-full border border-dashed opacity-30"
          style={{
            inset: '-8px',
            borderColor: step.ringColor,
          }}
        />

        {/* Main sphere */}
        <div
          className="relative w-[108px] h-[108px] rounded-full flex items-center justify-center"
          style={{
            background:
              'radial-gradient(circle at 35% 30%, #222, #0a0a0a 70%)',
            boxShadow: `
              0 12px 40px ${step.glowColor.replace('0.55', '0.3')},
              0 2px 8px rgba(0,0,0,0.9),
              inset 0 1.5px 0 rgba(255,255,255,0.08),
              inset 0 -2px 6px rgba(0,0,0,0.6)
            `,
            border: '1.5px solid rgba(255,255,255,0.07)',
          }}
        >
          {/* Specular highlight (3-D sheen) */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background:
                'radial-gradient(circle at 32% 28%, rgba(255,255,255,0.1) 0%, transparent 52%)',
            }}
          />

          <Icon
            size={34}
            style={{
              color: 'rgba(255,255,255,0.88)',
              filter: `drop-shadow(0 0 10px ${step.glowColor})`,
              position: 'relative',
              zIndex: 1,
            }}
          />
        </div>

        {/* Number badge */}
        <motion.div
          animate={{ scale: [1, 1.18, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, delay: index * 0.28, ease: 'easeInOut' }}
          className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full flex items-center justify-center z-20 text-white text-[10px] font-black"
          style={{
            background: step.badgeColor,
            boxShadow: `0 0 14px ${step.glowColor}, 0 2px 4px rgba(0,0,0,0.6)`,
          }}
        >
          {step.number}
        </motion.div>
      </motion.div>

      {/* Title */}
      <h3 className="text-white font-bold text-[15px] mb-2 tracking-wide">
        {step.title}
      </h3>

      {/* Description */}
      <p className="text-gray-500 text-xs leading-relaxed max-w-[155px]">
        {step.description}
      </p>
    </motion.div>
  )
}

/* ──────────────────────────────────────────
   Animated Connector between steps
────────────────────────────────────────── */
function Connector({ color }: { color: string }) {
  return (
    <div className="hidden md:flex flex-1 items-center mx-3 mt-[-56px]">
      {/* Track line */}
      <div className="relative w-full">
        <motion.div
          className="h-[1.5px] w-full"
          style={{
            background: `linear-gradient(90deg, ${color}50 0%, ${color}20 100%)`,
          }}
          initial={{ scaleX: 0, originX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
        />

        {/* Traveling pulse dot */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full"
          style={{
            background: color,
            boxShadow: `0 0 10px ${color}, 0 0 20px ${color}80`,
          }}
          animate={{ left: ['-5%', '105%'] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'linear', delay: 0.5 }}
        />
      </div>
    </div>
  )
}

/* ──────────────────────────────────────────
   Section Export
────────────────────────────────────────── */
export function HowItWorks() {
  return (
    <section className="py-24 bg-[#080808] overflow-hidden">
      <div className="container mx-auto px-6 max-w-6xl">

        {/* Badge */}
        <div className="flex justify-center mb-6">
          <span className="inline-flex items-center gap-2 px-5 py-1.5 rounded-full bg-[#111] border border-[#222] text-[11px] font-bold tracking-[0.2em] text-gray-400 uppercase">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: '#ff6b00', boxShadow: '0 0 6px #ff6b00' }}
            />
            Getting Started
          </span>
        </div>

        {/* Heading */}
        <motion.h2
          className="text-center text-4xl md:text-5xl font-black text-white mb-4"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
        >
          How It{' '}
          <span
            className="text-[#ff6b00]"
            style={{ textShadow: '0 0 30px rgba(255,107,0,0.45)' }}
          >
            Works
          </span>
        </motion.h2>

        {/* Subtitle */}
        <motion.p
          className="text-center text-gray-500 text-base mb-20 max-w-xs mx-auto leading-relaxed"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.12 }}
        >
          Get started in minutes and begin your journey to become a champion
        </motion.p>

        {/* Steps + Connectors */}
        <div
          className="flex flex-col md:flex-row items-center md:items-start justify-center gap-10 md:gap-0"
          style={{ perspective: 1400 }}
        >
          {STEPS.map((step, i) => (
            <React.Fragment key={step.number}>
              <StepCard step={step} index={i} />
              {i < STEPS.length - 1 && (
                <Connector color={STEPS[i + 1].ringColor} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  )
}
