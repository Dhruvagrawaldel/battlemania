'use client'

import { useEffect, useState } from 'react'
import { AdminLayout } from '@/components/admin/admin-layout'
import { Save, Plus, Pencil, X, Trophy, Gamepad2, Users, IndianRupee, Calendar, Upload, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

type MatchStatus = 'draft' | 'upcoming' | 'ongoing' | 'completed'
type TeamType = 'solo' | 'duo' | 'squad'

type MatchForm = {
    id: string
    title: string
    imageUrl: string
    game: string
    teamType: TeamType
    maxPlayers: number
    prize: number
    fee: number
    soloFee: number
    squadFee: number
    startTime: string
    status: MatchStatus
}

const MATCHES_STORAGE_KEY = 'admin-matches'

const formatDateTimeInput = (value?: string | null) => {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return ''
    // Add IST offset (5.5 hours) to display correctly in datetime-local
    const istOffset = 5.5 * 60 * 60 * 1000
    const istDate = new Date(date.getTime() + istOffset)
    return istDate.toISOString().slice(0, 16)
}

export default function AdminTournamentsPage() {
    const [matches, setMatches] = useState<MatchForm[]>([])
    const [editingId, setEditingId] = useState<string | null>(null)
    const [savingId, setSavingId] = useState<string | null>(null)
    const [uploadingId, setUploadingId] = useState<string | null>(null)
    const [loadError, setLoadError] = useState<string | null>(null)

    useEffect(() => {
        if (typeof window === 'undefined') return
        const loadMatches = async () => {
            const supabase = createClient()
            const { data, error } = await supabase
                .from('tournaments')
                .select('id, title, image_url, game, team_type, max_teams, prize_pool, entry_fee, start_time, status')
                .order('start_time', { ascending: true })

            if (error) {
                setLoadError(error.message)
                return
            }

            const normalized = (data || []).map((tournament: any) => ({
                id: tournament.id as string,
                title: (tournament.title ?? '') as string,
                imageUrl: (tournament.image_url ?? '') as string,
                game: (tournament.game ?? '') as string,
                teamType: (tournament.team_type ?? 'squad') as TeamType,
                maxPlayers: Number(tournament.max_teams ?? 0),
                prize: Number(tournament.prize_pool ?? 0),
                fee: Number(tournament.entry_fee ?? 0),
                soloFee: Number(tournament.solo_fee ?? 0),
                squadFee: Number(tournament.squad_fee ?? 0),
                startTime: formatDateTimeInput(tournament.start_time as string | null),
                status: (tournament.status ?? 'draft') as MatchStatus
            }))

            setMatches(normalized)
        }

        loadMatches()
    }, [])

    const createBlankMatch = () => ({
        id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: '',
        imageUrl: '',
        game: '',
        teamType: 'squad' as TeamType,
        maxPlayers: 0,
        prize: 0,
        fee: 0,
        soloFee: 0,
        squadFee: 0,
        startTime: '',
        status: 'draft' as MatchStatus
    })

    const startEdit = (id: string) => setEditingId(id)
    const stopEdit = () => setEditingId(null)

    const updateMatch = (id: string, field: keyof MatchForm, value: string | number) => {
        setMatches((prev) => prev.map((match) => (match.id === id ? { ...match, [field]: value } : match)))
    }

    const addMatch = () => {
        const newMatch = createBlankMatch()
        setMatches((prev) => [newMatch, ...prev])
        setEditingId(newMatch.id)
    }

    const removeMatch = (id: string) => {
        setMatches((prev) => prev.filter((match) => match.id !== id))
        if (editingId === id) setEditingId(null)
    }

    const handleImageUpload = async (id: string, file: File) => {
        setUploadingId(id)
        try {
            const formData = new FormData()
            formData.append('file', file)

            const response = await fetch('/api/admin/upload-image', {
                method: 'POST',
                body: formData
            })

            const result = await response.json()
            if (!response.ok) {
                throw new Error(result.error || 'Failed to upload image')
            }

            updateMatch(id, 'imageUrl', result.url)
        } catch (error: any) {
            console.error('Upload error:', error)
            alert(error.message || 'Error uploading image')
        } finally {
            setUploadingId(null)
        }
    }

    const safeJson = async (response: Response) => {
        const text = await response.text()
        if (!text) return {}
        try {
            return JSON.parse(text)
        } catch {
            return {}
        }
    }

    const persistMatch = async (match: MatchForm) => {
        setSavingId(match.id)
        try {
            const payload = {
                title: match.title,
                image_url: match.imageUrl,
                game: match.game,
                team_type: match.teamType,
                max_teams: match.maxPlayers,
                prize_pool: match.prize,
                entry_fee: match.fee,
                solo_fee: match.soloFee,
                squad_fee: match.squadFee,
                start_time: match.startTime ? new Date(`${match.startTime}+05:30`).toISOString() : null,
                status: match.status === 'draft' ? 'upcoming' : match.status
            }

            if (match.id.startsWith('match-')) {
                const response = await fetch('/api/admin/tournaments', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                })

                const result = await safeJson(response)
                if (!response.ok) {
                    throw new Error(result?.error || 'Failed to create tournament.')
                }

                setMatches((prev) =>
                    prev.map((item) => (item.id === match.id ? { ...item, id: result.id as string } : item))
                )
                setEditingId(null)
                return
            }

            const response = await fetch(`/api/admin/tournaments/${match.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
            const result = await safeJson(response)
            if (!response.ok) {
                throw new Error(result?.error || 'Failed to update tournament.')
            }
            setEditingId(null)
        } catch (error) {
            console.error('Save error:', error)
            const errMsg = error instanceof Error ? error.message : 'Failed to save match.'
            alert(errMsg)
        } finally {
            setSavingId(null)
        }
    }

    const deleteMatch = async (match: MatchForm) => {
        if (!match.id.startsWith('match-')) {
            try {
                const response = await fetch(`/api/admin/tournaments/${match.id}`, { method: 'DELETE' })
                const result = await safeJson(response)
                if (!response.ok) {
                    throw new Error(result?.error || 'Failed to delete tournament.')
                }
            } catch (error) {
                console.error(error)
                alert(error instanceof Error ? error.message : 'Failed to delete match.')
                return
            }
        }

        removeMatch(match.id)
    }

    return (
        <AdminLayout>
            <div className="space-y-8">
                <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-white uppercase tracking-tight">Match Management</h1>
                        <p className="text-sm text-gray-400">Create, edit, and schedule tournament matches.</p>
                    </div>
                    <button
                        onClick={addMatch}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] px-5 py-3 text-sm font-black uppercase tracking-widest text-white shadow-[0_20px_40px_rgba(255,87,34,0.35)] transition-transform hover:scale-105"
                    >
                        <Plus className="h-4 w-4" /> New Match
                    </button>
                </header>

                {loadError && (
                    <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
                        {loadError}
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {matches.map((match) => {
                        const isEditing = editingId === match.id
                        return (
                            <div
                                key={match.id}
                                className="relative rounded-3xl border border-[#2a2a2a] bg-[#101010] p-6 shadow-[0_30px_60px_rgba(0,0,0,0.45)] transition-all hover:-translate-y-2"
                                style={{
                                    transformStyle: 'preserve-3d',
                                    perspective: '1200px'
                                }}
                            >
                                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-[#ff5722]/10 via-transparent to-[#3d1b0f]/30" />

                                <div className="relative z-10 space-y-5" style={{ transform: 'translateZ(18px)' }}>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Match Photo</label>
                                        <div className="grid gap-3">
                                            <div className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#2a2a2a] bg-[#0d0d0d]">
                                                {match.imageUrl ? (
                                                    <img
                                                        src={match.imageUrl}
                                                        alt={match.title ? `${match.title} cover` : 'Match cover'}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-full w-full items-center justify-center text-xs font-bold uppercase tracking-[0.3em] text-gray-600">
                                                        No Image
                                                    </div>
                                                )}
                                            </div>
                                            <div className="flex gap-2">
                                                <input
                                                    disabled={!isEditing}
                                                    value={match.imageUrl ?? ''}
                                                    onChange={(event) => updateMatch(match.id, 'imageUrl', event.target.value)}
                                                    placeholder="Paste match image URL"
                                                    className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] px-4 py-3 text-xs font-bold text-white outline-none transition-colors focus:border-[#ff5722]/60"
                                                />
                                                {isEditing && (
                                                    <div className="relative shrink-0 flex items-center justify-center w-12 h-12 rounded-xl border border-[#2a2a2a] bg-[#1a1a1a] hover:bg-[#252525] transition-colors cursor-pointer overflow-hidden">
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            className="absolute inset-0 opacity-0 cursor-pointer z-10"
                                                            onChange={(e) => {
                                                                if (e.target.files && e.target.files[0]) {
                                                                    handleImageUpload(match.id, e.target.files[0])
                                                                    e.target.value = '' // Reset input
                                                                }
                                                            }}
                                                            disabled={uploadingId === match.id}
                                                        />
                                                        {uploadingId === match.id ? (
                                                            <Loader2 className="h-4 w-4 animate-spin text-[#ff5722]" />
                                                        ) : (
                                                            <Upload className="h-4 w-4 text-gray-400 group-hover:text-white" />
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="inline-flex items-center gap-2 rounded-full border border-[#ff5722]/40 bg-[#ff5722]/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-[#ff5722]">
                                            <Trophy className="h-3 w-3" /> {match.status}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            {!isEditing ? (
                                                <button
                                                    onClick={() => startEdit(match.id)}
                                                    className="rounded-full border border-[#2f2f2f] bg-[#151515] p-2 text-gray-300 transition-colors hover:text-white"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => persistMatch(match)}
                                                    className="rounded-full border border-[#2f2f2f] bg-[#151515] p-2 text-gray-300 transition-colors hover:text-white"
                                                >
                                                    <Save className="h-4 w-4" />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => deleteMatch(match)}
                                                className="rounded-full border border-[#2f2f2f] bg-[#151515] p-2 text-gray-300 transition-colors hover:text-red-400"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Match Title</label>
                                        <input
                                            disabled={!isEditing}
                                            value={match.title ?? ''}
                                            onChange={(event) => updateMatch(match.id, 'title', event.target.value)}
                                            placeholder="Enter match title"
                                            className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] px-4 py-3 text-sm font-bold text-white outline-none transition-colors focus:border-[#ff5722]/60"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Game</label>
                                            <div className="relative">
                                                <Gamepad2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                <input
                                                    disabled={!isEditing}
                                                    value={match.game ?? ''}
                                                    onChange={(event) => updateMatch(match.id, 'game', event.target.value)}
                                                    placeholder="BGMI"
                                                    className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] pl-10 pr-4 py-3 text-sm font-bold text-white outline-none focus:border-[#ff5722]/60"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Team Type</label>
                                            <select
                                                disabled={!isEditing}
                                                value={match.teamType ?? 'squad'}
                                                onChange={(event) => updateMatch(match.id, 'teamType', event.target.value as TeamType)}
                                                className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] px-4 py-3 text-sm font-bold text-white outline-none focus:border-[#ff5722]/60"
                                            >
                                                <option value="solo">Solo</option>
                                                <option value="duo">Duo</option>
                                                <option value="squad">Squad</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Row 3: Max Teams (full width) */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Max Teams</label>
                                        <div className="relative">
                                            <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                            <input
                                                disabled={!isEditing}
                                                type="number"
                                                value={match.maxPlayers ?? 0}
                                                onChange={(event) =>
                                                    updateMatch(
                                                        match.id,
                                                        'maxPlayers',
                                                        event.target.value === '' ? 0 : Number(event.target.value)
                                                    )
                                                }
                                                className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] pl-10 pr-4 py-3 text-sm font-bold text-white outline-none focus:border-[#ff5722]/60"
                                            />
                                        </div>
                                    </div>

                                    {/* Row 4: Prize Pool + Entry Fee */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Prize Pool</label>
                                            <div className="relative">
                                                <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                <input
                                                    disabled={!isEditing}
                                                    type="number"
                                                    value={match.prize ?? 0}
                                                    onChange={(event) =>
                                                        updateMatch(
                                                            match.id,
                                                            'prize',
                                                            event.target.value === '' ? 0 : Number(event.target.value)
                                                        )
                                                    }
                                                    className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] pl-10 pr-4 py-3 text-sm font-bold text-white outline-none focus:border-[#ff5722]/60"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Solo Fee</label>
                                            <div className="relative">
                                                <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                <input
                                                    disabled={!isEditing}
                                                    type="number"
                                                    value={match.soloFee ?? 0}
                                                    onChange={(event) =>
                                                        updateMatch(
                                                            match.id,
                                                            'soloFee',
                                                            event.target.value === '' ? 0 : Number(event.target.value)
                                                        )
                                                    }
                                                    className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] pl-10 pr-4 py-3 text-sm font-bold text-white outline-none focus:border-[#ff5722]/60"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Squad Fee</label>
                                            <div className="relative">
                                                <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                <input
                                                    disabled={!isEditing}
                                                    type="number"
                                                    value={match.squadFee ?? 0}
                                                    onChange={(event) =>
                                                        updateMatch(
                                                            match.id,
                                                            'squadFee',
                                                            event.target.value === '' ? 0 : Number(event.target.value)
                                                        )
                                                    }
                                                    className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] pl-10 pr-4 py-3 text-sm font-bold text-white outline-none focus:border-[#ff5722]/60"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 gap-3">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Generic Fee</label>
                                            <div className="relative">
                                                <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                <input
                                                    disabled={!isEditing}
                                                    type="number"
                                                    value={match.fee ?? 0}
                                                    onChange={(event) =>
                                                        updateMatch(
                                                            match.id,
                                                            'fee',
                                                            event.target.value === '' ? 0 : Number(event.target.value)
                                                        )
                                                    }
                                                    className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] pl-10 pr-4 py-3 text-sm font-bold text-white outline-none focus:border-[#ff5722]/60"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Row 5: Start Time + Status */}
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Start Time</label>
                                            <div className="relative">
                                                <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                                                <input
                                                    disabled={!isEditing}
                                                    type="datetime-local"
                                                    value={match.startTime ?? ''}
                                                    onChange={(event) => updateMatch(match.id, 'startTime', event.target.value)}
                                                    className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] pl-10 pr-4 py-3 text-sm font-bold text-white outline-none focus:border-[#ff5722]/60"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Status</label>
                                            <select
                                                disabled={!isEditing}
                                                value={match.status ?? 'draft'}
                                                onChange={(event) => updateMatch(match.id, 'status', event.target.value as MatchStatus)}
                                                className="w-full rounded-xl border border-[#2a2a2a] bg-[#0d0d0d] px-4 py-3 text-sm font-bold text-white outline-none focus:border-[#ff5722]/60"
                                            >
                                                <option value="draft">Draft</option>
                                                <option value="upcoming">Upcoming</option>
                                                <option value="ongoing">Ongoing</option>
                                                <option value="completed">Completed</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Row 6: Save button */}
                                    <button
                                        onClick={() => persistMatch(match)}
                                        className="w-full rounded-xl bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] px-4 py-3 text-xs font-black uppercase tracking-[0.2em] text-white shadow-[0_8px_24px_rgba(255,87,34,0.3)] transition-all hover:scale-[1.02] hover:shadow-[0_12px_32px_rgba(255,87,34,0.4)]"
                                    >
                                        {savingId === match.id ? 'Saving...' : 'Save Match'}
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </AdminLayout>
    )
}
