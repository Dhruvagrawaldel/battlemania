'use client'

import { useState, useRef, useEffect } from 'react'

export function DynamicPlayerInputs({ maxPlayers = 3, minPlayers = 1 }: { maxPlayers?: number, minPlayers?: number }) {
    const [players, setPlayers] = useState<string[]>([''])
    const lastInputRef = useRef<HTMLInputElement>(null)

    // Focus last input when a new one is added
    useEffect(() => {
        if (players.length > 1 && lastInputRef.current) {
            lastInputRef.current.focus()
        }
    }, [players.length])

    const handlePlayerChange = (index: number, value: string) => {
        const newPlayers = [...players]
        newPlayers[index] = value
        setPlayers(newPlayers)
    }

    const addPlayer = () => {
        if (players.length < maxPlayers) {
            setPlayers([...players, ''])
        }
    }

    const removePlayer = (index: number) => {
        if (players.length > minPlayers) {
            const newPlayers = players.filter((_, i) => i !== index)
            setPlayers(newPlayers)
        }
    }

    const serializedPlayers = players.filter(p => p.trim()).join('\n')

    return (
        <div className="space-y-4">
            <input type="hidden" name="player_uids" value={serializedPlayers} />
            
            <div className="space-y-3">
                {players.map((player, index) => (
                    <div key={index} className="flex flex-col gap-1.5 animate-in fade-in slide-in-from-top-2 duration-300">
                        <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest flex justify-between items-center">
                            <span>Player {index + 1}</span>
                            {players.length > minPlayers && (
                                <button
                                    type="button"
                                    onClick={() => removePlayer(index)}
                                    className="text-red-500 hover:text-red-400 font-semibold transition-colors flex items-center gap-1 bg-red-500/10 px-2 py-0.5 rounded"
                                >
                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                    Remove
                                </button>
                            )}
                        </label>
                        <input
                            ref={index === players.length - 1 ? lastInputRef : null}
                            type="text"
                            required
                            autoComplete="new-password"
                            data-lpignore="true"
                            spellCheck="false"
                            value={player}
                            onChange={(e) => handlePlayerChange(index, e.target.value)}
                            placeholder="Enter Member BGMI ID"
                            className="w-full h-12 rounded-xl border border-white/10 bg-black/40 px-4 text-white text-sm font-mono focus:outline-none focus:border-[#ff5b22] focus:ring-1 focus:ring-[#ff5b22] focus:bg-white/5 transition-all duration-300 placeholder:text-[#555] placeholder:font-sans"
                        />
                    </div>
                ))}
            </div>

            {players.length < maxPlayers && (
                <button
                    type="button"
                    onClick={addPlayer}
                    className="w-full h-12 rounded-xl border border-dashed border-[#ff5b22]/50 bg-[#ff5b22]/5 text-[#ff5b22] text-sm font-bold flex items-center justify-center gap-2 hover:bg-[#ff5b22]/10 active:scale-[0.98] transition-all duration-300"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" /></svg>
                    Add Player
                </button>
            )}
            
            <p className="text-gray-500 text-[12px] font-medium flex items-center gap-1.5 mt-2">
                <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                Include all members except the team leader.
            </p>
        </div>
    )
}
