'use client'

import { useEffect, useRef, useState } from 'react'
import type { LeaderboardEntry } from './actions'
import { Trophy, Swords, Medal } from 'lucide-react'

export function LeaderboardClient({ winners }: { winners: LeaderboardEntry[] }) {
    const [visible, setVisible] = useState<boolean[]>(Array(winners.length).fill(false))
    const canvasRef = useRef<HTMLCanvasElement>(null)

    // Staggered card entrance
    useEffect(() => {
        winners.forEach((_, i) => {
            setTimeout(() => {
                setVisible(prev => {
                    const next = [...prev]
                    next[i] = true
                    return next
                })
            }, 300 + i * 160)
        })
    }, [winners])

    // Hexagon particle canvas
    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        let animId: number
        const hexes: {
            x: number; y: number; size: number; speed: number;
            opacity: number; angle: number; rotSpeed: number
        }[] = []

        const resize = () => {
            canvas.width = window.innerWidth
            canvas.height = window.innerHeight
        }
        resize()
        window.addEventListener('resize', resize)

        for (let i = 0; i < 28; i++) {
            hexes.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                size: 18 + Math.random() * 40,
                speed: 0.12 + Math.random() * 0.25,
                opacity: 0.04 + Math.random() * 0.09,
                angle: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.008,
            })
        }

        const drawHex = (x: number, y: number, size: number, angle: number, opacity: number) => {
            ctx.save()
            ctx.translate(x, y)
            ctx.rotate(angle)
            ctx.beginPath()
            for (let i = 0; i < 6; i++) {
                const a = (Math.PI / 3) * i
                const px = size * Math.cos(a)
                const py = size * Math.sin(a)
                i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
            }
            ctx.closePath()
            ctx.strokeStyle = `rgba(255, 107, 0, ${opacity})`
            ctx.lineWidth = 1.2
            ctx.stroke()
            ctx.restore()
        }

        const tick = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height)
            hexes.forEach(h => {
                h.y -= h.speed
                h.angle += h.rotSpeed
                if (h.y + h.size < 0) {
                    h.y = canvas.height + h.size
                    h.x = Math.random() * canvas.width
                }
                drawHex(h.x, h.y, h.size, h.angle, h.opacity)
            })
            animId = requestAnimationFrame(tick)
        }
        tick()

        return () => {
            cancelAnimationFrame(animId)
            window.removeEventListener('resize', resize)
        }
    }, [])

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Rajdhani:wght@500;700&family=Share+Tech+Mono&display=swap');

        .lb-root {
          min-height: 100vh;
          background: #0a0a0f;
          position: relative;
          overflow: hidden;
          padding: 48px 16px 64px;
          font-family: 'Rajdhani', sans-serif;
        }

        /* scanline overlay */
        .lb-root::after {
          content: '';
          position: fixed;
          inset: 0;
          background: repeating-linear-gradient(
            0deg,
            transparent,
            transparent 3px,
            rgba(0,0,0,0.18) 3px,
            rgba(0,0,0,0.18) 4px
          );
          pointer-events: none;
          z-index: 1;
        }

        /* grid texture */
        .lb-root::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(255,107,0,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,107,0,0.04) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
          z-index: 0;
        }

        .lb-canvas {
          position: fixed;
          inset: 0;
          z-index: 0;
          pointer-events: none;
        }

        .lb-content {
          position: relative;
          z-index: 2;
          max-width: 680px;
          margin: 0 auto;
        }

        /* ── Header ── */
        .lb-header {
          text-align: center;
          margin-bottom: 40px;
        }
        .lb-eyebrow {
          font-family: 'Share Tech Mono', monospace;
          color: #ff6b00;
          font-size: 11px;
          letter-spacing: 6px;
          text-transform: uppercase;
          margin-bottom: 8px;
          opacity: 0.8;
        }
        .lb-title {
          font-family: 'Orbitron', sans-serif;
          font-size: clamp(28px, 5vw, 42px);
          font-weight: 900;
          color: #fff;
          letter-spacing: 4px;
          text-transform: uppercase;
          text-shadow:
            0 0 20px rgba(255,107,0,0.6),
            0 0 60px rgba(255,107,0,0.3);
          margin: 0;
        }
        .lb-title span {
          color: #ff6b00;
        }
        .lb-divider {
          width: 120px;
          height: 2px;
          background: linear-gradient(90deg, transparent, #ff6b00, transparent);
          margin: 16px auto 0;
        }

        /* ── Card wrapper — 3D scene ── */
        .lb-cards {
          display: flex;
          flex-direction: column;
          gap: 14px;
          perspective: 900px;
        }

        /* ── Each card ── */
        .lb-card {
          transform: perspective(900px) rotateX(5deg);
          transform-style: preserve-3d;
          transform-origin: center top;
          transition:
            transform 0.35s cubic-bezier(.23,1,.32,1),
            box-shadow 0.35s ease,
            opacity 0.5s ease;
          opacity: 0;
          will-change: transform, opacity;
          cursor: pointer;
          border-radius: 14px;
        }
        .lb-card.visible {
          opacity: 1;
        }
        .lb-card:hover {
          transform: perspective(900px) rotateX(-8deg) translateZ(20px) scale(1.03);
          box-shadow:
            0 30px 60px rgba(0,0,0,0.7),
            0 0 30px rgba(255,107,0,0.25),
            inset 0 1px 0 rgba(255,255,255,0.1);
        }

        /* card inner */
        .lb-card-inner {
          background: linear-gradient(135deg, #12121e 0%, #0e0e1a 60%, #16101a 100%);
          border: 1px solid rgba(255,107,0,0.25);
          border-radius: 14px;
          padding: 18px 20px;
          display: flex;
          align-items: center;
          gap: 18px;
          position: relative;
          overflow: hidden;
        }
        .lb-card-inner::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(
            120deg,
            rgba(255,107,0,0.03) 0%,
            transparent 50%,
            rgba(255,107,0,0.06) 100%
          );
          border-radius: inherit;
          pointer-events: none;
        }

        /* Depth shadow underneath */
        .lb-card::after {
          content: '';
          position: absolute;
          bottom: -12px;
          left: 8%;
          width: 84%;
          height: 20px;
          background: rgba(0,0,0,0.5);
          filter: blur(12px);
          border-radius: 50%;
          z-index: -1;
        }

        /* ── RANK-1 gold shimmer ── */
        .lb-card.rank-1 .lb-card-inner {
          border-color: rgba(255,200,50,0.45);
          background: linear-gradient(135deg, #1a1408 0%, #0e0e1a 60%, #1a120a 100%);
        }
        .lb-card.rank-1 .lb-card-inner::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(
            105deg,
            transparent 20%,
            rgba(255,210,80,0.08) 45%,
            rgba(255,160,30,0.14) 50%,
            transparent 70%
          );
          background-size: 300% 100%;
          animation: shimmer 3s ease-in-out infinite;
          border-radius: inherit;
          pointer-events: none;
        }
        @keyframes shimmer {
          0%   { background-position: 100% 0; }
          50%  { background-position: -100% 0; }
          100% { background-position: 100% 0; }
        }

        /* ── Rank badge (metallic coin) ── */
        .lb-rank {
          flex-shrink: 0;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Orbitron', sans-serif;
          font-size: 15px;
          font-weight: 900;
          position: relative;
          box-shadow:
            0 4px 12px rgba(0,0,0,0.6),
            inset 0 1px 0 rgba(255,255,255,0.25),
            inset 0 -2px 4px rgba(0,0,0,0.4);
        }
        .lb-card.rank-1 .lb-rank { background: linear-gradient(145deg,#ffd700,#b8860b); color: #2a1800; }
        .lb-card.rank-2 .lb-rank { background: linear-gradient(145deg,#c0c0c0,#707070); color: #111; }
        .lb-card.rank-3 .lb-rank { background: linear-gradient(145deg,#cd7f32,#7b4900); color: #fff; }
        .lb-card.rank-n .lb-rank { background: linear-gradient(145deg,#2a2a3e,#1a1a2e); color: #ff6b00; border: 1px solid rgba(255,107,0,0.5); }

        /* ── Avatar ── */
        .lb-avatar {
          flex-shrink: 0;
          width: 52px;
          height: 52px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Orbitron', sans-serif;
          font-weight: 700;
          font-size: 14px;
          color: #fff;
          background: linear-gradient(135deg, #1e1e2e, #2a1a0e);
          border: 2px solid rgba(255,107,0,0.6);
          box-shadow:
            0 0 20px #ff6b00,
            0 0 40px rgba(255,107,0,0.35),
            inset 0 0 12px rgba(255,107,0,0.1);
          text-shadow: 0 0 8px rgba(255,107,0,0.8);
        }

        /* ── Player info ── */
        .lb-info {
          flex: 1;
          min-width: 0;
        }
        .lb-name {
          font-family: 'Orbitron', sans-serif;
          font-size: 16px;
          font-weight: 700;
          color: #fff;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-shadow: 0 0 10px rgba(255,255,255,0.3);
        }
        .lb-game {
          font-family: 'Rajdhani', sans-serif;
          font-size: 13px;
          color: rgba(255,255,255,0.4);
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-top: 2px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .lb-stats {
          display: flex;
          gap: 12px;
          margin-top: 4px;
        }
        .lb-stat-badge {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          background: rgba(255, 255, 255, 0.05);
          padding: 2px 6px;
          border-radius: 4px;
          color: #ccc;
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        /* ── Prize ── */
        .lb-prize {
          font-family: 'Share Tech Mono', monospace;
          font-size: 22px;
          font-weight: 400;
          color: #ff6b00;
          white-space: nowrap;
          animation: prize-pulse 2.5s ease-in-out infinite;
          text-shadow:
            0 0 12px rgba(255,107,0,0.8),
            0 0 30px rgba(255,107,0,0.4);
        }
        @keyframes prize-pulse {
          0%, 100% { opacity: 1; text-shadow: 0 0 12px rgba(255,107,0,0.8), 0 0 30px rgba(255,107,0,0.4); }
          50%       { opacity: 0.85; text-shadow: 0 0 6px rgba(255,107,0,0.5), 0 0 20px rgba(255,107,0,0.2); }
        }

        /* ── Card entrance animation ── */
        @keyframes card-flip-in {
          from {
            opacity: 0;
            transform: perspective(900px) rotateX(90deg) translateY(-30px);
          }
          to {
            opacity: 1;
            transform: perspective(900px) rotateX(5deg) translateY(0);
          }
        }
        .lb-card.visible {
          animation: card-flip-in 0.55s cubic-bezier(.23,1,.32,1) forwards;
        }

        /* ── Bottom bar ── */
        .lb-bottom {
          margin-top: 28px;
          border-radius: 14px;
          background: linear-gradient(135deg, #12121e, #0e0e1a);
          border: 1px solid rgba(255,107,0,0.2);
          padding: 18px 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          transform: perspective(900px) rotateX(3deg);
        }

        .lb-bottom-label {
          font-family: 'Rajdhani', sans-serif;
          font-size: 13px;
          letter-spacing: 3px;
          color: rgba(255,255,255,0.4);
          text-transform: uppercase;
        }
        .lb-bottom-count {
          font-family: 'Orbitron', sans-serif;
          font-size: clamp(22px, 4vw, 32px);
          font-weight: 900;
          color: #fff;
          letter-spacing: 2px;
          text-shadow: 0 0 20px rgba(255,255,255,0.5);
        }

        /* LIVE badge */
        .lb-live {
          display: flex;
          align-items: center;
          gap: 10px;
          background: rgba(0,200,80,0.08);
          border: 1px solid rgba(0,200,80,0.3);
          border-radius: 40px;
          padding: 6px 16px;
        }
        .lb-live-dot {
          position: relative;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: #00c853;
          box-shadow: 0 0 8px #00c853;
          flex-shrink: 0;
        }
        .lb-live-dot::before,
        .lb-live-dot::after {
          content: '';
          position: absolute;
          inset: -4px;
          border-radius: 50%;
          border: 1.5px solid rgba(0,200,80,0.5);
          animation: live-ripple 1.8s ease-out infinite;
        }
        .lb-live-dot::after {
          inset: -8px;
          animation-delay: 0.6s;
        }
        @keyframes live-ripple {
          0%   { transform: scale(0.6); opacity: 1; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        .lb-live-text {
          font-family: 'Orbitron', sans-serif;
          font-size: 11px;
          font-weight: 700;
          color: #00c853;
          letter-spacing: 3px;
        }
      `}</style>

            <div className="lb-root">
                <canvas ref={canvasRef} className="lb-canvas" />

                <div className="lb-content">
                    {/* Header */}
                    <div className="lb-header mt-8">
                        <p className="lb-eyebrow">// tournament results</p>
                        <h1 className="lb-title">Official <span>Leaderboard</span></h1>
                        <div className="lb-divider" />
                    </div>

                    {/* Empty State */}
                    {winners.length === 0 && (
                        <div className="bg-[#111]/80 backdrop-blur-xl border border-white/10 rounded-2xl p-12 text-center text-white relative z-10 mx-auto w-full max-w-lg mb-8">
                            <Trophy className="w-16 h-16 text-[#ff6b00]/50 mx-auto mb-4" />
                            <h3 className="text-xl font-bold font-['Orbitron'] mb-2">Awaiting Results</h3>
                            <p className="text-gray-400">Match results will appear here once official tournament data is processed.</p>
                        </div>
                    )}

                    {/* Cards */}
                    <div className="lb-cards">
                        {winners.map((w, i) => {
                            const rankClass = w.rank <= 3 ? `rank-${w.rank}` : 'rank-n';
                            return (
                                <div
                                    key={w.teamId}
                                    className={`lb-card ${rankClass}${visible[i] ? ' visible' : ''}`}
                                    style={{ animationDelay: '0ms' }}
                                >
                                    <div className="lb-card-inner">
                                        {/* Rank coin */}
                                        <div className="lb-rank">{w.rank}</div>

                                        {/* Avatar */}
                                        <div className="lb-avatar">{w.initials}</div>

                                        {/* Info */}
                                        <div className="lb-info">
                                            <div className="lb-name">{w.name}</div>
                                            <div className="lb-game">{w.game}</div>
                                            <div className="lb-stats">
                                                <span className="lb-stat-badge">
                                                    <Trophy className="w-3 h-3 text-amber-400" />
                                                    {w.wins} Wins
                                                </span>
                                                <span className="lb-stat-badge">
                                                    <Swords className="w-3 h-3 text-gray-400" />
                                                    {w.matches} Matches
                                                </span>
                                            </div>
                                        </div>

                                        {/* Prize */}
                                        <div className="lb-prize">₹{w.prize.toLocaleString()}</div>
                                    </div>
                                </div>
                            )
                        })}
                    </div>

                    {/* Bottom bar */}
                    {winners.length > 0 && (
                        <div className="lb-bottom mt-8">
                            <div>
                                <div className="lb-bottom-label">Registered Teams</div>
                                <div className="lb-bottom-count">{winners.length}</div>
                            </div>
                            <div className="lb-live">
                                <div className="lb-live-dot" />
                                <span className="lb-live-text">LIVE</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}
