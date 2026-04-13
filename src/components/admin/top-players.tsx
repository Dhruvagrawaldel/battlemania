'use client'

import { Trophy, TrendingUp, Wallet, Activity, Medal, Crown, Award, Edit2, X, Trash2 } from 'lucide-react'
import { TopPlayer } from '@/lib/admin-player-actions'
import { useState } from 'react'
import { updateUserProfile } from '@/lib/admin-user-actions'
import { createClient } from '@/lib/supabase/client'

interface TopPlayersProps {
    initialPlayers: TopPlayer[]
    stats: {
        totalPlayers: number
        activePlayers: number
        totalWalletValue: number
        playersWithBalance: number
    }
}

export function TopPlayers({ initialPlayers, stats }: TopPlayersProps) {
    const [sortBy, setSortBy] = useState<'balance' | 'transactions' | 'wins'>('balance')
    const [players, setPlayers] = useState(initialPlayers)
    const [editingUser, setEditingUser] = useState<TopPlayer | null>(null)
    const [userTournaments, setUserTournaments] = useState<{ id: string, title: string, game: string }[]>([])
    const [isLoadingTournaments, setIsLoadingTournaments] = useState(false)
    const [isSaving, setIsSaving] = useState(false)

    const supabase = createClient()

    const handleEditClick = async (player: TopPlayer) => {
        setEditingUser(player)
        setUserTournaments([])
        setIsLoadingTournaments(true)
        
        try {
            const { data: teamMemberships } = await supabase
                .from('team_members')
                .select('team_id')
                .eq('user_id', player.id)
                
            if (teamMemberships && teamMemberships.length > 0) {
                const teamIds = teamMemberships.map((tm: any) => tm.team_id)
                
                const { data: registrations } = await supabase
                    .from('tournament_registrations')
                    .select(`
                        id,
                        tournaments ( id, title, game )
                    `)
                    .in('team_id', teamIds)
                    
                if (registrations) {
                    const uniqueTournaments = registrations.map((r: any) => r.tournaments as any)
                    const deduped: any[] = []
                    const seen = new Set()
                    for (const t of uniqueTournaments) {
                        if (t && !seen.has(t.id)) {
                            seen.add(t.id)
                            deduped.push(t)
                        }
                    }
                    setUserTournaments(deduped)
                }
            }
        } catch (err) {
            console.error(err)
        }
        setIsLoadingTournaments(false)
    }

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingUser) return
        setIsSaving(true)

        try {
            const res = await updateUserProfile(editingUser.id, {
                username: editingUser.username,
                role: editingUser.role,
                wallet_balance: editingUser.wallet_balance
            })

            if (res.success) {
                setPlayers(players.map((p: any) => p.id === editingUser.id ? editingUser : p))
                setEditingUser(null)
            } else {
                alert(res.error || 'Update failed')
            }
        } catch (err) {
            alert('An error occurred')
        } finally {
            setIsSaving(false)
        }
    }

    const handleSortChange = async (newSort: 'balance' | 'transactions' | 'wins') => {
        setSortBy(newSort)
        // In a real implementation, you would fetch new data here
        // For now, we'll just re-sort the existing data
        const sorted = [...players].sort((a, b) => {
            switch (newSort) {
                case 'balance':
                    return b.wallet_balance - a.wallet_balance
                case 'transactions':
                    return b.total_transactions - a.total_transactions
                case 'wins':
                    return b.matches_won - a.matches_won
                default:
                    return 0
            }
        })
        setPlayers(sorted.map((p: any, i: number) => ({ ...p, rank: i + 1 })))
    }

    const getRankIcon = (rank: number) => {
        switch (rank) {
            case 1:
                return <Crown className="w-5 h-5 text-yellow-400" />
            case 2:
                return <Medal className="w-5 h-5 text-gray-300" />
            case 3:
                return <Award className="w-5 h-5 text-orange-400" />
            default:
                return <span className="text-gray-500 font-bold">#{rank}</span>
        }
    }

    const getRankBadgeColor = (rank: number) => {
        switch (rank) {
            case 1:
                return 'from-yellow-500 to-yellow-600'
            case 2:
                return 'from-gray-400 to-gray-500'
            case 3:
                return 'from-orange-500 to-orange-600'
            default:
                return 'from-[#2a2a2a] to-[#3a3a3a]'
        }
    }

    return (
        <div className="space-y-6">
            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/20 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                            <Activity className="w-5 h-5 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-black text-white">{stats.totalPlayers}</p>
                            <p className="text-xs text-gray-400">Total Players</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 border border-green-500/20 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-green-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-black text-white">{stats.activePlayers}</p>
                            <p className="text-xs text-gray-400">Active (7 days)</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border border-purple-500/20 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                            <Wallet className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-black text-white">₹{stats.totalWalletValue.toLocaleString('en-IN')}</p>
                            <p className="text-xs text-gray-400">Total Wallet Value</p>
                        </div>
                    </div>
                </div>

                <div className="bg-gradient-to-br from-[#ff5722]/10 to-[#ff6b3d]/10 border border-[#ff5722]/20 rounded-xl p-4">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-lg bg-[#ff5722]/20 flex items-center justify-center">
                            <Trophy className="w-5 h-5 text-[#ff5722]" />
                        </div>
                        <div>
                            <p className="text-2xl font-black text-white">{stats.playersWithBalance}</p>
                            <p className="text-xs text-gray-400">With Balance</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Top Players Table */}
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden">
                {/* Header */}
                <div className="p-6 border-b border-[#2a2a2a]">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center">
                                <Trophy className="w-5 h-5 text-white" />
                            </div>
                            <div>
                                <h2 className="text-xl font-black text-white">Top Players Leaderboard</h2>
                                <p className="text-sm text-gray-400">Ranked by performance metrics</p>
                            </div>
                        </div>

                        {/* Sort Buttons */}
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-400 mr-2">Sort by:</span>
                            <button
                                onClick={() => handleSortChange('balance')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${sortBy === 'balance'
                                    ? 'bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] text-white'
                                    : 'bg-[#2a2a2a] text-gray-400 hover:bg-[#3a3a3a]'
                                    }`}
                            >
                                Balance
                            </button>
                            <button
                                onClick={() => handleSortChange('transactions')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${sortBy === 'transactions'
                                    ? 'bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] text-white'
                                    : 'bg-[#2a2a2a] text-gray-400 hover:bg-[#3a3a3a]'
                                    }`}
                            >
                                Transactions
                            </button>
                            <button
                                onClick={() => handleSortChange('wins')}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${sortBy === 'wins'
                                    ? 'bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] text-white'
                                    : 'bg-[#2a2a2a] text-gray-400 hover:bg-[#3a3a3a]'
                                    }`}
                            >
                                Wins
                            </button>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#2a2a2a] bg-[#0f0f0f]">
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Rank</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Player</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Wallet Balance</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Transactions</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Total Deposits</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Total Withdrawals</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Matches</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Win Rate</th>
                                <th className="text-right py-4 px-6 text-xs font-bold text-gray-400 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {players.map((player) => (
                                <tr
                                    key={player.id}
                                    className="border-b border-[#2a2a2a]/50 hover:bg-[#2a2a2a]/30 transition-colors"
                                >
                                    {/* Rank */}
                                    <td className="py-4 px-6">
                                        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${getRankBadgeColor(player.rank)} flex items-center justify-center`}>
                                            {getRankIcon(player.rank)}
                                        </div>
                                    </td>

                                    {/* Player */}
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            {player.avatar_url ? (
                                                <img
                                                    src={player.avatar_url}
                                                    alt={player.username}
                                                    className="w-10 h-10 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center text-white text-sm font-bold">
                                                    {player.username[0]?.toUpperCase()}
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-sm font-bold text-white">{player.username}</p>
                                            </div>
                                        </div>
                                    </td>

                                    {/* Wallet Balance */}
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-2">
                                            <Wallet className="w-4 h-4 text-green-400" />
                                            <span className="text-sm font-bold text-green-400">
                                                ₹{player.wallet_balance.toLocaleString('en-IN')}
                                            </span>
                                        </div>
                                    </td>

                                    {/* Transactions */}
                                    <td className="py-4 px-6">
                                        <span className="text-sm font-bold text-white">{player.total_transactions}</span>
                                    </td>

                                    {/* Total Deposits */}
                                    <td className="py-4 px-6">
                                        <span className="text-sm text-blue-400">
                                            ₹{player.total_deposits.toLocaleString('en-IN')}
                                        </span>
                                    </td>

                                    {/* Total Withdrawals */}
                                    <td className="py-4 px-6">
                                        <span className="text-sm text-orange-400">
                                            ₹{player.total_withdrawals.toLocaleString('en-IN')}
                                        </span>
                                    </td>

                                    {/* Matches */}
                                    <td className="py-4 px-6">
                                        <div className="text-sm text-gray-400">
                                            <span className="text-white font-bold">{player.matches_won}</span>
                                            <span className="text-gray-500"> / {player.matches_played}</span>
                                        </div>
                                    </td>

                                    {/* Win Rate */}
                                    <td className="py-4 px-6">
                                        {player.matches_played > 0 ? (
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 max-w-[100px]">
                                                    <div className="h-2 bg-[#2a2a2a] rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all"
                                                            style={{ width: `${player.win_rate}%` }}
                                                        />
                                                    </div>
                                                </div>
                                                <span className="text-sm font-bold text-green-400">
                                                    {player.win_rate.toFixed(0)}%
                                                </span>
                                            </div>
                                        ) : (
                                            <span className="text-sm text-gray-500">N/A</span>
                                        )}
                                    </td>

                                    {/* Actions */}
                                    <td className="py-4 px-6 text-right">
                                        <button 
                                            onClick={() => handleEditClick(player)}
                                            className="p-2 hover:bg-[#2a2a2a] rounded-lg text-gray-400 hover:text-[#ff5722] transition-colors"
                                            title="Edit Player"
                                        >
                                            <Edit2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Empty State */}
                {players.length === 0 && (
                    <div className="p-12 text-center">
                        <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                        <p className="text-gray-400 font-bold">No players found</p>
                        <p className="text-sm text-gray-500 mt-1">Players will appear here once they start playing</p>
                    </div>
                )}
            </div>

            {/* Edit Modal */}
            {editingUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="w-full max-w-md bg-[#1a1a1a] border border-[#2a2a2a] rounded-3xl p-8 shadow-2xl relative">
                        <button 
                            onClick={() => setEditingUser(null)}
                            className="absolute right-6 top-6 p-2 hover:bg-[#2a2a2a] rounded-full text-gray-400 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-14 h-14 rounded-2xl bg-[#ff5722]/10 flex items-center justify-center">
                                <Edit2 className="w-6 h-6 text-[#ff5722]" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-white">Edit Profile</h2>
                                <p className="text-xs text-gray-400 uppercase font-black tracking-widest">User ID: {editingUser.id.slice(0, 8)}...</p>
                            </div>
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Username</label>
                                <input
                                    type="text"
                                    className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#ff5722]/50 transition-colors"
                                    value={editingUser.username}
                                    onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Role</label>
                                <select
                                    className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#ff5722]/50"
                                    value={editingUser.role}
                                    onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}
                                >
                                    <option value="player">Player</option>
                                    <option value="captain">Captain</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Settlement Balance (₹)</label>
                                <div className="relative">
                                    <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                    <input
                                        type="number"
                                        className="w-full bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-[#ff5722]/50"
                                        value={editingUser.wallet_balance}
                                        onChange={(e) => setEditingUser({ ...editingUser, wallet_balance: Number(e.target.value) })}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 mt-4 border-t border-[#2a2a2a] pt-4">
                                <label className="text-xs font-black text-gray-400 uppercase tracking-widest ml-1">Joined Tournaments</label>
                                <div className="bg-[#0d0d0d] border border-[#2a2a2a] rounded-xl p-4 max-h-40 overflow-y-auto w-full">
                                    {isLoadingTournaments ? (
                                        <p className="text-gray-500 text-sm italic py-2 text-center">Loading tournaments...</p>
                                    ) : userTournaments.length > 0 ? (
                                        <ul className="space-y-2 text-sm text-white">
                                            {userTournaments.map((t: any) => (
                                                <li key={t.id} className="flex justify-between items-center bg-[#1a1a1a] px-3 py-2 rounded-lg border border-[#333]">
                                                    <span className="font-bold truncate" title={t.title}>{t.title}</span>
                                                    <span className="text-[10px] text-[#ff5722] bg-[#ff5722]/10 border border-[#ff5722]/20 px-2 py-0.5 rounded uppercase font-black tracking-wider whitespace-nowrap ml-2">{t.game}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-gray-500 text-sm italic py-2 text-center">No tournaments joined.</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setEditingUser(null)}
                                    className="flex-1 px-6 py-4 bg-[#2a2a2a] rounded-2xl text-white font-black hover:bg-[#3a3a3a] transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="flex-1 px-6 py-4 bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] rounded-2xl text-white font-black shadow-lg shadow-[#ff5722]/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                                >
                                    {isSaving ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
