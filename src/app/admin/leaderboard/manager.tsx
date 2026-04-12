'use client'

import { useState } from 'react'
import { Trophy, Plus, Trash2, Loader2, Award, Coins } from 'lucide-react'
import { addMatchResult, deleteMatchResult } from './actions'

interface Props {
    initialResults: any[]
    tournaments: any[]
    teams: any[]
}

export default function LeaderboardManager({ initialResults, tournaments, teams }: Props) {
    const [results, setResults] = useState(initialResults)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isDeleting, setIsDeleting] = useState<string | null>(null)

    // Form State
    const [tournamentId, setTournamentId] = useState('')
    const [teamId, setTeamId] = useState('')
    const [position, setPosition] = useState(1)
    const [prize, setPrize] = useState(0)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!tournamentId || !teamId) return alert('Please select tournament and team')

        setIsSubmitting(true)
        const res = await addMatchResult({ tournament_id: tournamentId, team_id: teamId, position, prize })
        
        if (res.success) {
            // Find names for local update
            const t = tournaments.find(x => x.id === tournamentId)
            const team = teams.find(x => x.id === teamId)
            
            const newRes = {
                tournament_id: tournamentId,
                team_id: teamId,
                position,
                prize,
                tournament: { title: t?.title },
                team: { name: team?.name }
            }
            setResults([newRes, ...results])
            setPrize(0)
            setPosition(1)
            setTeamId('')
        } else {
            alert(res.error || 'Failed to add result')
        }
        setIsSubmitting(false)
    }

    const handleDelete = async (tId: string, teamId: string) => {
        if (!confirm('Remove this result?')) return
        setIsDeleting(`${tId}-${teamId}`)
        const res = await deleteMatchResult(tId, teamId)
        if (res.success) {
            setResults(results.filter(r => !(r.tournament_id === tId && r.team_id === teamId)))
        }
        setIsDeleting(null)
    }

    return (
        <div className="space-y-8">
            {/* Add Result Panel */}
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-3xl p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-12 opacity-5 scale-150 rotate-12 group-hover:scale-[1.6] group-hover:rotate-[15deg] transition-transform duration-700">
                    <Trophy className="w-32 h-32 text-white" />
                </div>
                
                <h2 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                    <Plus className="w-5 h-5 text-[#ff5722]" />
                    Add Tournament Winner
                </h2>

                <form onSubmit={handleSubmit} className="grid md:grid-cols-4 gap-6 items-end relative z-10">
                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Tournament</label>
                        <select 
                            value={tournamentId} 
                            onChange={(e) => setTournamentId(e.target.value)}
                            className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#ff5722]/50 transition-colors"
                        >
                            <option value="">Select Tournament</option>
                            {tournaments.map(t => (
                                <option key={t.id} value={t.id}>{t.title}</option>
                            ))}
                        </select>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Winner Team</label>
                        <select 
                            value={teamId} 
                            onChange={(e) => setTeamId(e.target.value)}
                            className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#ff5722]/50 transition-colors"
                        >
                            <option value="">Select Team</option>
                            {teams.map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Rank</label>
                            <input 
                                type="number" 
                                min="1" 
                                value={position} 
                                onChange={(e) => setPosition(parseInt(e.target.value))}
                                className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#ff5722]/50"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Prize (₹)</label>
                            <input 
                                type="number" 
                                value={prize} 
                                onChange={(e) => setPrize(parseInt(e.target.value))}
                                className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#ff5722]/50"
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="w-full bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] text-white py-3.5 rounded-xl font-black shadow-lg shadow-[#ff5722]/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                        {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Plus className="w-5 h-5" /> Save Entry</>}
                    </button>
                </form>
            </div>

            {/* List Table */}
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-3xl overflow-hidden shadow-2xl">
                <table className="w-full">
                    <thead className="bg-[#0f0f0f] border-b border-[#2a2a2a]">
                        <tr>
                            <th className="text-left py-5 px-8 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Tournament</th>
                            <th className="text-left py-5 px-8 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Team</th>
                            <th className="text-left py-5 px-8 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Rank</th>
                            <th className="text-left py-5 px-8 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Prize</th>
                            <th className="text-right py-5 px-8 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2a2a2a]/50">
                        {results.map((res, i) => (
                            <tr key={`${res.tournament_id}-${res.team_id}`} className="hover:bg-white/[0.02] transition-colors group">
                                <td className="py-4 px-8">
                                    <p className="font-bold text-white group-hover:text-[#ff5722] transition-colors">{res.tournament?.title}</p>
                                </td>
                                <td className="py-4 px-8">
                                    <p className="font-black text-gray-300">{res.team?.name}</p>
                                </td>
                                <td className="py-4 px-8">
                                    <div className="flex items-center gap-2">
                                        <Award className={`w-4 h-4 ${res.position === 1 ? 'text-yellow-400' : 'text-gray-500'}`} />
                                        <span className={`font-black ${res.position === 1 ? 'text-yellow-400' : 'text-white'}`}>#{res.position}</span>
                                    </div>
                                </td>
                                <td className="py-4 px-8 text-green-400 font-black">
                                    <div className="flex items-center gap-1.5">
                                        <Coins className="w-3.5 h-3.5" />
                                        ₹{res.prize.toLocaleString()}
                                    </div>
                                </td>
                                <td className="py-4 px-8 text-right">
                                    <button 
                                        onClick={() => handleDelete(res.tournament_id, res.team_id)}
                                        disabled={isDeleting === `${res.tournament_id}-${res.team_id}`}
                                        className="p-2.5 bg-red-500/10 text-red-500 rounded-xl border border-red-500/20 hover:bg-red-500 hover:text-white transition-all duration-300 disabled:opacity-50"
                                    >
                                        {isDeleting === `${res.tournament_id}-${res.team_id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {results.length === 0 && (
                            <tr>
                                <td colSpan={5} className="py-20 text-center text-gray-600 font-bold italic">
                                    No leaderboard entries found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
