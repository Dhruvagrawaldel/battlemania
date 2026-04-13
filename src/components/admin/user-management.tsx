'use client'

import { useState, useEffect } from 'react'
import { 
    Users, 
    Search, 
    Edit2, 
    Trash2, 
    TrendingUp, 
    TrendingDown, 
    Shield, 
    User, 
    MoreVertical,
    Check,
    X,
    Filter,
    Wallet,
    Trophy
} from 'lucide-react'
import { UserWithStats, updateUserProfile, deleteUser } from '@/lib/admin-user-actions'
import { createClient } from '@/lib/supabase/client'

interface UserManagementProps {
    initialUsers: UserWithStats[]
}

export function UserManagement({ initialUsers }: UserManagementProps) {
    const [users, setUsers] = useState(initialUsers)
    const [searchTerm, setSearchTerm] = useState('')
    const [editingUser, setEditingUser] = useState<UserWithStats | null>(null)
    const [isDeleting, setIsDeleting] = useState<string | null>(null)
    const [filterRole, setFilterRole] = useState<string>('all')
    const [isMounted, setIsMounted] = useState(false)
    const [userTournaments, setUserTournaments] = useState<{ id: string, title: string, game: string }[]>([])
    const [isLoadingTournaments, setIsLoadingTournaments] = useState(false)

    const supabase = createClient()

    useEffect(() => {
        setIsMounted(true)
    }, [])

    const filteredUsers = users.filter(user => {
        const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             user.id.includes(searchTerm)
        const matchesRole = filterRole === 'all' || user.role === filterRole
        return matchesSearch && matchesRole
    })

    const handleEditClick = async (user: UserWithStats) => {
        setEditingUser(user)
        setUserTournaments([])
        setIsLoadingTournaments(true)
        
        try {
            const { data: teamMemberships } = await supabase
                .from('team_members')
                .select('team_id')
                .eq('user_id', user.id)
                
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

        const res = await updateUserProfile(editingUser.id, {
            username: editingUser.username,
            role: editingUser.role,
            wallet_balance: editingUser.wallet_balance
        })

        if (res.success) {
            alert('User updated successfully')
            setUsers(users.map((u: any) => u.id === editingUser.id ? editingUser : u))
            setEditingUser(null)
        } else {
            alert(res.error || 'Failed to update user')
        }
    }

    const handleDelete = async (userId: string) => {
        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return

        setIsDeleting(userId)
        const res = await deleteUser(userId)

        if (res.success) {
            alert('User deleted successfully')
            setUsers(users.filter(u => u.id !== userId))
        } else {
            alert(res.error || 'Failed to delete user')
        }
        setIsDeleting(null)
    }

    return (
        <div className="space-y-6">
            {/* Page Header & Stats */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-white mb-2">User Management</h1>
                    <p className="text-gray-400">Manage player accounts, settlements, and performance stats.</p>
                </div>
                <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-6 py-4 flex items-center gap-6">
                    <div className="text-center">
                        <p className="text-2xl font-black text-[#ff5722]">{users.length}</p>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Total Users</p>
                    </div>
                    <div className="w-px h-10 bg-[#2a2a2a]"></div>
                    <div className="text-center">
                        <p className="text-2xl font-black text-green-500">
                            {users.reduce((sum, u) => sum + u.matches_won, 0)}
                        </p>
                        <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Total Wins</p>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search by username or ID..."
                        className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-gray-600 focus:outline-none focus:border-[#ff5722]/50 transition-colors"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <select
                        className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white font-bold text-sm focus:outline-none focus:border-[#ff5722]/50"
                        value={filterRole}
                        onChange={(e) => setFilterRole(e.target.value)}
                    >
                        <option value="all">All Roles</option>
                        <option value="player">Players</option>
                        <option value="captain">Captains</option>
                        <option value="admin">Admins</option>
                    </select>
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-[#2a2a2a] bg-[#0f0f0f]">
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">User</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Role</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Matches (W/L)</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Settlement (Balance)</th>
                                <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Joined</th>
                                <th className="text-right py-4 px-6 text-xs font-bold text-gray-400 uppercase tracking-widest">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#2a2a2a]/50">
                            {filteredUsers.map((user) => (
                                <tr key={user.id} className="hover:bg-[#2a2a2a]/30 transition-colors group">
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff6b3d] flex items-center justify-center font-black text-white shadow-lg overflow-hidden">
                                                {user.avatar_url ? (
                                                    <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                                                ) : (
                                                    user.username[0].toUpperCase()
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-white group-hover:text-[#ff5722] transition-colors">{user.username}</p>
                                                <p className="text-[10px] text-gray-500 font-mono tracking-tighter truncate w-32">{user.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                            user.role === 'admin' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                            user.role === 'captain' ? 'bg-[#ff5722]/10 text-[#ff5722] border border-[#ff5722]/20' :
                                            'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                                        }`}>
                                            {user.role === 'admin' && <Shield className="w-3 h-3" />}
                                            {user.role === 'captain' && <Trophy className="w-3 h-3" />}
                                            {user.role === 'player' && <User className="w-3 h-3" />}
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-white">{user.matches_played}</span>
                                                <span className="text-[10px] text-gray-500 font-bold uppercase">Total</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-green-500">{user.matches_won}</span>
                                                <span className="text-[10px] text-gray-500 font-bold uppercase">Wins</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-sm font-black text-red-500">{user.matches_lost}</span>
                                                <span className="text-[10px] text-gray-500 font-bold uppercase">Loss</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <div className="flex items-center gap-2 text-white font-black">
                                            <Wallet className="w-4 h-4 text-[#ff5722]" />
                                            <span>₹{user.wallet_balance.toLocaleString('en-IN')}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-6">
                                        <p className="text-xs text-gray-400 font-bold">
                                            {isMounted ? new Date(user.created_at).toLocaleDateString('en-GB') : '...'}
                                        </p>
                                    </td>
                                    <td className="py-4 px-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => handleEditClick(user)}
                                                className="p-2 hover:bg-[#2a2a2a] rounded-lg text-gray-400 hover:text-white transition-colors"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(user.id)}
                                                disabled={isDeleting === user.id}
                                                className="p-2 hover:bg-red-500/10 rounded-lg text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {filteredUsers.length === 0 && (
                        <div className="py-20 text-center">
                            <Users className="w-12 h-12 text-[#2a2a2a] mx-auto mb-4" />
                            <p className="text-gray-400 font-black">No users found</p>
                            <p className="text-xs text-gray-500">Try adjusting your search or filters.</p>
                        </div>
                    )}
                </div>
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
                                <p className="text-[10px] text-gray-500 ml-1 italic">Manually adjusting balance will bypass normal transaction flows.</p>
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
                                        <p className="text-gray-500 text-sm italic py-2 text-center">This user hasn't joined any tournaments yet.</p>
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
                                    className="flex-1 px-6 py-4 bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] rounded-2xl text-white font-black shadow-lg shadow-[#ff5722]/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
