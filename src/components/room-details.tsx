'use client'

import { useState } from 'react'
import { Copy, Check, Lock, ShieldAlert } from 'lucide-react'

type RoomDetailsProps = {
    roomId: string | null
    roomPassword: string | null
    isPublished: boolean
    isRegistered: boolean
}

export function MatchRoomDetails({ roomId, roomPassword, isPublished, isRegistered }: RoomDetailsProps) {
    const [copiedId, setCopiedId] = useState(false)
    const [copiedPass, setCopiedPass] = useState(false)

    if (!isRegistered) {
        return (
            <div className="bg-[#111] border border-[#2a2a2a] rounded-2xl p-6 text-center space-y-3 shadow-lg my-8">
                <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto">
                    <Lock className="w-5 h-5 text-red-500" />
                </div>
                <h3 className="text-white font-black text-lg">Match Details Locked</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto">You must register for this tournament to unlock the Room ID and Password.</p>
            </div>
        )
    }

    if (!isPublished) {
        return (
            <div className="bg-[#111] border border-[#2a2a2a] rounded-2xl p-6 text-center space-y-3 shadow-lg my-8">
                <div className="w-12 h-12 bg-yellow-500/10 border border-yellow-500/20 rounded-full flex items-center justify-center mx-auto">
                    <ShieldAlert className="w-5 h-5 text-yellow-500" />
                </div>
                <h3 className="text-white font-black text-lg">Room Details Under Preparation</h3>
                <p className="text-gray-400 text-sm max-w-sm mx-auto">You are registered! The Room ID and Password will be revealed here before the match starts.</p>
            </div>
        )
    }

    const handleCopy = (text: string, isPass: boolean) => {
        if (!text) return
        navigator.clipboard.writeText(text)
        if (isPass) {
            setCopiedPass(true)
            setTimeout(() => setCopiedPass(false), 2000)
        } else {
            setCopiedId(true)
            setTimeout(() => setCopiedId(false), 2000)
        }
    }

    return (
        <div className="bg-gradient-to-br from-[#1a1005] to-[#0a0600] border border-[#ff5722]/30 rounded-3xl p-8 my-8 relative overflow-hidden shadow-[0_0_40px_rgba(255,87,34,0.1)]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#ff5722] opacity-[0.03] blur-[60px] pointer-events-none" />
            
            <div className="flex items-center gap-3 mb-6 relative z-10">
                <div className="w-10 h-10 bg-[#ff5722]/10 border border-[#ff5722]/20 rounded-full flex items-center justify-center">
                    <ShieldAlert className="w-5 h-5 text-[#ff5722]" />
                </div>
                <div>
                    <h3 className="text-white font-black text-xl">Match Credentials Revealed</h3>
                    <p className="text-[#ff5722] text-xs font-bold uppercase tracking-widest mt-0.5">Do not share with anyone outside your team</p>
                </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 relative z-10">
                <div className="bg-[#111] border border-[#2a2a2a] rounded-2xl p-4 flex items-center justify-between group hover:border-[#ff5722]/40 transition-colors">
                    <div>
                        <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">Room ID</p>
                        <p className="text-white font-mono text-xl">{roomId || 'N/A'}</p>
                    </div>
                    <button
                        onClick={() => handleCopy(roomId || '', false)}
                        className="w-10 h-10 rounded-xl bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#ff5722] transition-colors"
                        title="Copy Room ID"
                    >
                        {copiedId ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                </div>

                <div className="bg-[#111] border border-[#2a2a2a] rounded-2xl p-4 flex items-center justify-between group hover:border-[#ff5722]/40 transition-colors">
                    <div>
                        <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest mb-1">Room Password</p>
                        <p className="text-white font-mono text-xl">{roomPassword || 'N/A'}</p>
                    </div>
                    <button
                        onClick={() => handleCopy(roomPassword || '', true)}
                        className="w-10 h-10 rounded-xl bg-[#1a1a1a] flex items-center justify-center text-gray-400 hover:text-white hover:bg-[#ff5722] transition-colors"
                        title="Copy Password"
                    >
                        {copiedPass ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                </div>
            </div>
        </div>
    )
}
