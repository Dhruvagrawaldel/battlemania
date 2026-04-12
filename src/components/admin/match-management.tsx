'use client'

import { useState, useEffect } from 'react'
import { Lock, Unlock, Eye, EyeOff, Save, CheckCircle2, Shield, Gamepad2, Calendar } from 'lucide-react'
import { saveRoomCredentials, getTournamentsForRoomManagement } from '@/lib/room-actions'

type Tournament = {
    id: string
    title: string
    game: string
    status: string
    start_time: string
    room_id: string | null
    room_password: string | null
    is_published: boolean
}

export function MatchManagement() {
    const [tournaments, setTournaments] = useState<Tournament[]>([])
    const [loading, setLoading] = useState(true)
    const [selected, setSelected] = useState<Tournament | null>(null)
    const [roomId, setRoomId] = useState('')
    const [roomPassword, setRoomPassword] = useState('')
    const [isPublished, setIsPublished] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [saving, setSaving] = useState(false)
    const [saved, setSaved] = useState(false)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        getTournamentsForRoomManagement().then(data => {
            setTournaments(data)
            setLoading(false)
        })
    }, [])

    const handleSelect = (t: Tournament) => {
        setSelected(t)
        setRoomId(t.room_id ?? '')
        setRoomPassword(t.room_password ?? '')
        setIsPublished(t.is_published)
        setSaved(false)
        setError(null)
    }

    const handleSave = async () => {
        if (!selected) return
        setSaving(true)
        setError(null)
        const res = await saveRoomCredentials(selected.id, roomId, roomPassword, isPublished)
        setSaving(false)
        if (res.success) {
            setSaved(true)
            // Update local list
            setTournaments(prev => prev.map(t =>
                t.id === selected.id
                    ? { ...t, room_id: roomId || null, room_password: roomPassword || null, is_published: isPublished }
                    : t
            ))
            setTimeout(() => setSaved(false), 3000)
        } else {
            setError(res.error ?? 'Failed to save')
        }
    }

    const statusColor = (s: string) => {
        if (s === 'ongoing') return 'text-green-400 bg-green-400/10 border-green-400/20'
        if (s === 'upcoming') return 'text-blue-400 bg-blue-400/10 border-blue-400/20'
        return 'text-gray-400 bg-gray-400/10 border-gray-400/20'
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-black text-white mb-1">Match Room Management</h1>
                <p className="text-gray-400 text-sm">Set and publish Room ID & Password for each tournament</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Tournament List */}
                <div className="lg:col-span-2 bg-[#111] border border-[#2a2a2a] rounded-2xl overflow-hidden">
                    <div className="px-5 py-4 border-b border-[#2a2a2a] flex items-center gap-3">
                        <Gamepad2 className="w-4 h-4 text-[#ff5722]" />
                        <span className="font-black text-white text-sm uppercase tracking-widest">Tournaments</span>
                        <span className="ml-auto text-xs text-gray-500 bg-[#1a1a1a] px-2 py-0.5 rounded-full border border-[#2a2a2a]">{tournaments.length}</span>
                    </div>
                    <div className="divide-y divide-[#1e1e1e] max-h-[540px] overflow-y-auto">
                        {loading ? (
                            <div className="p-8 text-center text-gray-500 text-sm">Loading...</div>
                        ) : tournaments.length === 0 ? (
                            <div className="p-8 text-center text-gray-500 text-sm">No tournaments found</div>
                        ) : tournaments.map(t => (
                            <button
                                key={t.id}
                                onClick={() => handleSelect(t)}
                                className={`w-full text-left px-5 py-4 transition-all hover:bg-[#1a1a1a] ${selected?.id === t.id ? 'bg-[#1a1a1a] border-l-2 border-[#ff5722]' : 'border-l-2 border-transparent'}`}
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-white font-bold text-sm truncate">{t.title}</p>
                                        <p className="text-gray-500 text-xs mt-0.5">{t.game || 'Unknown Game'}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border uppercase ${statusColor(t.status)}`}>{t.status}</span>
                                        {t.is_published ? (
                                            <span className="flex items-center gap-1 text-[10px] text-green-400 font-bold">
                                                <Unlock className="w-2.5 h-2.5" /> Published
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-[10px] text-gray-500 font-bold">
                                                <Lock className="w-2.5 h-2.5" /> Hidden
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Edit Panel */}
                <div className="lg:col-span-3">
                    {!selected ? (
                        <div className="h-full bg-[#111] border border-[#2a2a2a] rounded-2xl flex items-center justify-center p-12 text-center">
                            <div>
                                <Shield className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                                <p className="text-gray-500 font-bold">Select a tournament</p>
                                <p className="text-gray-600 text-sm mt-1">to manage its room credentials</p>
                            </div>
                        </div>
                    ) : (
                        <div className="bg-[#111] border border-[#2a2a2a] rounded-2xl overflow-hidden">
                            {/* Header */}
                            <div className="px-6 py-5 border-b border-[#2a2a2a] bg-[#0d0d0d]">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-white font-black text-lg">{selected.title}</h2>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Calendar className="w-3 h-3 text-gray-500" />
                                            <span className="text-gray-500 text-xs">
                                                {new Date(selected.start_time).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                                            </span>
                                        </div>
                                    </div>
                                    <span className={`text-[10px] font-black px-3 py-1 rounded-full border uppercase ${statusColor(selected.status)}`}>
                                        {selected.status}
                                    </span>
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Room ID */}
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Room ID</label>
                                    <input
                                        type="text"
                                        value={roomId}
                                        onChange={e => setRoomId(e.target.value)}
                                        placeholder="Enter Room ID (e.g. 12345678)"
                                        className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl py-3 px-4 text-white font-mono focus:outline-none focus:border-[#ff5722]/50 transition-colors placeholder:text-gray-700"
                                    />
                                </div>

                                {/* Room Password */}
                                <div className="space-y-2">
                                    <label className="text-xs font-black text-gray-400 uppercase tracking-widest">Room Password</label>
                                    <div className="relative">
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            value={roomPassword}
                                            onChange={e => setRoomPassword(e.target.value)}
                                            placeholder="Enter Room Password"
                                            className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl py-3 px-4 pr-12 text-white font-mono focus:outline-none focus:border-[#ff5722]/50 transition-colors placeholder:text-gray-700"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors p-1"
                                        >
                                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Publish Toggle */}
                                <div className="flex items-center justify-between bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl px-5 py-4">
                                    <div>
                                        <p className="text-white font-black text-sm">Publish Room Details</p>
                                        <p className="text-gray-500 text-xs mt-0.5">Registered players will see Room ID & Password</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsPublished(!isPublished)}
                                        className={`relative w-12 h-6 rounded-full transition-all duration-300 flex-shrink-0 ${isPublished ? 'bg-[#ff5722]' : 'bg-[#2a2a2a]'}`}
                                    >
                                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${isPublished ? 'left-7' : 'left-1'}`} />
                                    </button>
                                </div>

                                {/* Status Preview */}
                                <div className={`rounded-xl px-5 py-3 border text-sm flex items-center gap-3 ${isPublished ? 'bg-green-500/5 border-green-500/20' : 'bg-yellow-500/5 border-yellow-500/20'}`}>
                                    {isPublished ? (
                                        <>
                                            <Unlock className="w-4 h-4 text-green-400" />
                                            <span className="text-green-400 font-bold">Room details are VISIBLE to registered players</span>
                                        </>
                                    ) : (
                                        <>
                                            <Lock className="w-4 h-4 text-yellow-400" />
                                            <span className="text-yellow-400 font-bold">Room details are HIDDEN from all players</span>
                                        </>
                                    )}
                                </div>

                                {/* Error */}
                                {error && (
                                    <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-sm text-red-400 font-bold">
                                        {error}
                                    </div>
                                )}

                                {/* Save Button */}
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className={`w-full py-4 rounded-2xl font-black text-white transition-all flex items-center justify-center gap-2 ${saved
                                        ? 'bg-green-600 cursor-default'
                                        : 'bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-[#ff5722]/20 disabled:opacity-50'
                                    }`}
                                >
                                    {saved ? (
                                        <><CheckCircle2 className="w-5 h-5" /> Saved Successfully!</>
                                    ) : saving ? (
                                        'Saving...'
                                    ) : (
                                        <><Save className="w-5 h-5" /> Save Room Credentials</>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
