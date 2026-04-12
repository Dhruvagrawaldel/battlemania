'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
    LayoutDashboard, 
    History, 
    Wallet, 
    User, 
    TrendingUp, 
    Trophy, 
    DollarSign, 
    Gamepad2,
    Calendar,
    Users,
    ChevronRight,
    Search,
    Filter,
    ArrowUpRight,
    Plus,
    Clock
} from 'lucide-react'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'
import { createClient } from '@/lib/supabase/client'
import { getWalletBalance, getTransactionHistory, Transaction } from '@/lib/wallet-actions'

type TabType = 'dashboard' | 'history' | 'wallet' | 'profile'

export default function ProfileDashboard() {
    const [activeTab, setActiveTab] = useState<TabType>('dashboard')
    const [user, setUser] = useState<any>(null)
    const [profile, setProfile] = useState<any>(null)
    const [balance, setBalance] = useState(0)
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [registrations, setRegistrations] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [isEditing, setIsEditing] = useState(false)
    const [editUsername, setEditUsername] = useState('')
    const [isSaving, setIsSaving] = useState(false)

    const supabase = createClient()

    useEffect(() => {
        const loadData = async () => {
            setLoading(true)
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) {
                window.location.href = '/login'
                return
            }
            setUser(user)

            // Fetch profile
            const { data: profileData } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single()
            setProfile(profileData)
            setEditUsername(profileData?.username || '')

            // Fetch wallet
            const balRes = await getWalletBalance()
            if (balRes.data) setBalance(balRes.data.balance)

            // Fetch transactions
            const histRes = await getTransactionHistory()
            if (histRes.data) setTransactions(histRes.data)

            // Fetch match history (registrations)
            const { data: regData } = await supabase
                .from('tournament_registrations')
                .select(`
                    id,
                    created_at,
                    tournaments (
                        id,
                        title,
                        game,
                        start_time,
                        prize_pool,
                        status
                    ),
                    teams (
                        name
                    )
                `)
                .order('created_at', { ascending: false })
            
            setRegistrations(regData || [])
            setLoading(false)
        }

        loadData()
    }, [])

    const handleSaveProfile = async () => {
        setIsSaving(true)
        const { error } = await supabase
            .from('profiles')
            .update({ username: editUsername })
            .eq('id', user.id)

        if (!error) {
            setProfile({ ...profile, username: editUsername })
            setIsEditing(false)
        } else {
            alert('Error updating profile: ' + error.message)
        }
        setIsSaving(false)
    }

    const tabs = [
        { id: 'dashboard', label: 'DASHBOARD', icon: LayoutDashboard },
        { id: 'history', label: 'Match History', icon: History },
        { id: 'wallet', label: 'Wallet', icon: Wallet },
        { id: 'profile', label: 'Profile', icon: User },
    ]

    const stats = [
        { label: 'Total Matches', value: registrations.length.toString(), icon: Gamepad2, color: 'from-[#ff5722] to-[#ff8a65]' },
        { label: 'Matches Won', value: '0', icon: Trophy, color: 'from-yellow-500 to-amber-600' },
        { label: 'Total Earnings', value: `₹${balance}`, icon: DollarSign, color: 'from-green-500 to-emerald-600' },
    ]

    return (
        <div className="min-h-screen bg-[#0d0d0d] text-white">
            <Navbar />
            
            <main className="container mx-auto px-4 py-12 pt-28">
                <div className="flex flex-col lg:flex-row gap-8">
                    
                    {/* Sidebar */}
                    <aside className="w-full lg:w-64 shrink-0">
                        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden sticky top-28">
                            <div className="p-6 border-b border-[#2a2a2a]">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#ff5722] to-[#ff8a65] flex items-center justify-center text-xl font-black italic">
                                        {profile?.username?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="overflow-hidden">
                                        <h3 className="font-bold text-white truncate">{profile?.username || 'Gamer'}</h3>
                                        <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <nav className="p-2">
                                {tabs.map((tab) => {
                                    const Icon = tab.icon
                                    return (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id as TabType)}
                                            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all duration-300 ${
                                                activeTab === tab.id 
                                                ? 'bg-[#ff5722] text-white shadow-[0_0_20px_rgba(255,87,34,0.3)]' 
                                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                            }`}
                                        >
                                            <Icon className={`w-5 h-5 ${activeTab === tab.id ? 'animate-pulse' : ''}`} />
                                            {tab.label}
                                        </button>
                                    )
                                })}
                            </nav>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <div className="flex-1 min-w-0">
                        
                        {/* Header */}
                        <div className="mb-8">
                            <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase mb-2">
                                {activeTab === 'dashboard' ? 'My Dashboard' : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                            </h1>
                            <p className="text-gray-400">
                                {activeTab === 'dashboard' 
                                    ? 'Track your tournaments, earnings, and gaming performance.' 
                                    : `Manage your ${activeTab} details and history.`}
                            </p>
                        </div>

                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.3 }}
                            >
                                {activeTab === 'dashboard' && (
                                    <div className="space-y-8">
                                        {/* Stats Grid */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                            {stats.map((stat, i) => {
                                                const Icon = stat.icon
                                                return (
                                                    <motion.div
                                                        key={stat.label}
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={{ delay: i * 0.1 }}
                                                        className="relative group cursor-pointer"
                                                    >
                                                        <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-10 blur-xl group-hover:opacity-20 transition-opacity`} />
                                                        <div className="relative bg-[#1a1a1a] border border-[#2a2a2a] p-6 rounded-2xl group-hover:border-[#ff5722]/50 transition-all">
                                                            <div className="flex items-center justify-between mb-4">
                                                                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg shadow-black/20`}>
                                                                    <Icon className="w-6 h-6 text-white" />
                                                                </div>
                                                                <TrendingUp className="w-4 h-4 text-green-500" />
                                                            </div>
                                                            <h3 className="text-3xl font-black text-white mb-1 tracking-tight">{stat.value}</h3>
                                                            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">{stat.label}</p>
                                                        </div>
                                                    </motion.div>
                                                )
                                            })}
                                        </div>

                                        {/* Recent Matches Section */}
                                        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden">
                                            <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between">
                                                <h2 className="text-xl font-bold flex items-center gap-2">
                                                    <Gamepad2 className="w-5 h-5 text-[#ff5722]" />
                                                    Recent Matches
                                                </h2>
                                                <button 
                                                    onClick={() => setActiveTab('history')}
                                                    className="text-sm font-bold text-[#ff5722] hover:text-[#ff8a65] transition-colors flex items-center gap-1"
                                                >
                                                    View All <ChevronRight className="w-4 h-4" />
                                                </button>
                                            </div>
                                            <div className="divide-y divide-[#2a2a2a]">
                                                {registrations.length > 0 ? (
                                                    registrations.slice(0, 5).map((reg) => (
                                                        <div key={reg.id} className="p-6 flex flex-wrap items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors">
                                                            <div className="flex items-center gap-4">
                                                                <div className="w-12 h-12 rounded-lg bg-[#0d0d0d] flex items-center justify-center border border-[#2a2a2a]">
                                                                    <Trophy className="w-6 h-6 text-[#ff5722]" />
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-bold text-white">{reg.tournaments.title}</h4>
                                                                    <p className="text-xs text-gray-500 flex items-center gap-2">
                                                                        <Calendar className="w-3 h-3" />
                                                                        {new Date(reg.tournaments.start_time).toLocaleDateString()}
                                                                        <span className="w-1 h-1 rounded-full bg-gray-700" />
                                                                        {reg.tournaments.game}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                            <div className="flex items-center gap-8">
                                                                <div className="hidden md:block">
                                                                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Status</p>
                                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                                        reg.tournaments.status === 'ongoing' ? 'bg-green-500/10 text-green-500' : 'bg-blue-500/10 text-blue-500'
                                                                    }`}>
                                                                        {reg.tournaments.status}
                                                                    </span>
                                                                </div>
                                                                <div className="hidden md:block text-right">
                                                                    <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-1">Prize</p>
                                                                    <p className="text-sm font-black text-white">₹{reg.tournaments.prize_pool || '0'}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="p-12 text-center text-gray-500">
                                                        <p className="italic mb-2">No matches found</p>
                                                        <p className="text-sm">Join tournaments to see your match history here.</p>
                                                        <a href="/tournaments" className="mt-4 inline-block px-6 py-2 bg-[#ff5722] text-white rounded-lg font-bold text-sm">Find Tournaments</a>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'history' && (
                                    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl overflow-hidden">
                                        <div className="p-6 border-b border-[#2a2a2a] flex items-center justify-between flex-wrap gap-4">
                                            <div className="flex items-center gap-4 bg-[#0d0d0d] px-3 py-1.5 rounded-xl border border-[#2a2a2a]">
                                                <Search className="w-4 h-4 text-gray-500" />
                                                <input type="text" placeholder="Search matches..." className="bg-transparent border-none outline-none text-sm text-white w-40" />
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button className="px-3 py-1.5 rounded-lg bg-[#2a2a2a] text-xs font-bold text-gray-300 hover:text-white transition-colors flex items-center gap-2">
                                                    <Filter className="w-3 h-3" /> Filter
                                                </button>
                                            </div>
                                        </div>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-[#0d0d0d]/50 text-gray-500 text-[10px] font-black uppercase tracking-widest">
                                                    <tr>
                                                        <th className="px-6 py-4">Tournament</th>
                                                        <th className="px-6 py-4">Game</th>
                                                        <th className="px-6 py-4">Team</th>
                                                        <th className="px-6 py-4">Date</th>
                                                        <th className="px-6 py-4">Prize</th>
                                                        <th className="px-6 py-4">Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-[#2a2a2a]">
                                                    {registrations.map((reg) => (
                                                        <tr key={reg.id} className="hover:bg-white/[0.01] transition-colors">
                                                            <td className="px-6 py-4 font-bold text-white text-sm">{reg.tournaments.title}</td>
                                                            <td className="px-6 py-4 text-gray-400 text-sm">{reg.tournaments.game}</td>
                                                            <td className="px-6 py-4 text-[#ff5722] text-sm font-bold">{reg.teams.name}</td>
                                                            <td className="px-6 py-4 text-gray-500 text-xs">{new Date(reg.tournaments.start_time).toLocaleDateString()}</td>
                                                            <td className="px-6 py-4 text-amber-500 text-sm font-black">₹{reg.tournaments.prize_pool || '0'}</td>
                                                            <td className="px-6 py-4">
                                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                                                    reg.tournaments.status === 'ongoing' ? 'bg-green-500/10 text-green-500' : 'bg-gray-500/10 text-gray-500'
                                                                }`}>
                                                                    {reg.tournaments.status}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            {registrations.length === 0 && (
                                                <div className="py-20 text-center text-gray-500 italic">No registrations found.</div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'wallet' && (
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0d0d0d] p-8 rounded-3xl border border-[#ff5722]/30 relative overflow-hidden group">
                                                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                                                    <Wallet className="w-32 h-32 text-[#ff5722]" />
                                                </div>
                                                <p className="text-sm font-black text-gray-400 uppercase tracking-[0.2em] mb-2">Available Balance</p>
                                                <h2 className="text-5xl font-black text-white mb-8 tracking-tighter italic">₹{balance.toLocaleString()}</h2>
                                                <div className="flex gap-4">
                                                    <a href="/wallet" className="flex-1 bg-[#ff5722] hover:bg-[#ff6b3d] text-white py-4 rounded-2xl font-black uppercase italic tracking-widest text-center transition-all shadow-lg shadow-[#ff5722]/20">
                                                        Top Up
                                                    </a>
                                                    <a href="/wallet" className="flex-1 bg-white/5 hover:bg-white/10 text-white py-4 rounded-2xl font-black uppercase italic tracking-widest text-center border border-white/10 transition-all">
                                                        Withdraw
                                                    </a>
                                                </div>
                                            </div>

                                            <div className="bg-[#1a1a1a] border border-[#2a2a2a] p-8 rounded-3xl">
                                                <h3 className="text-xl font-bold mb-6">Wallet Stats</h3>
                                                <div className="space-y-4">
                                                    <div className="flex items-center justify-between p-4 bg-[#0d0d0d] rounded-2xl border border-[#2a2a2a]">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500">
                                                                <ArrowUpRight className="w-5 h-5" />
                                                            </div>
                                                            <span className="text-sm font-bold text-gray-400">Total Deposited</span>
                                                        </div>
                                                        <span className="text-lg font-black text-white">₹{transactions.filter(t => t.type === 'deposit' && t.status === 'completed').reduce((sum, t) => sum + t.amount, 0).toLocaleString()}</span>
                                                    </div>
                                                    <div className="flex items-center justify-between p-4 bg-[#0d0d0d] rounded-2xl border border-[#2a2a2a]">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 rounded-xl bg-[#ff5722]/10 flex items-center justify-center text-[#ff5722]">
                                                                <Trophy className="w-5 h-5" />
                                                            </div>
                                                            <span className="text-sm font-bold text-gray-400">Total Winnings</span>
                                                        </div>
                                                        <span className="text-lg font-black text-white">₹0</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-3xl overflow-hidden">
                                            <div className="p-6 border-b border-[#2a2a2a]">
                                                <h3 className="text-xl font-bold flex items-center gap-2">
                                                    <History className="w-5 h-5 text-[#ff5722]" />
                                                    Recent Transactions
                                                </h3>
                                            </div>
                                            <div className="divide-y divide-[#2a2a2a]">
                                                {transactions.slice(0, 5).map((txn) => (
                                                    <div key={txn.id} className="p-6 flex items-center justify-between hover:bg-white/[0.01] transition-colors">
                                                        <div className="flex items-center gap-4">
                                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                                                txn.type === 'deposit' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'
                                                            }`}>
                                                                {txn.type === 'deposit' ? <ArrowUpRight className="w-5 h-5" /> : <ArrowUpRight className="w-5 h-5 rotate-180" />}
                                                            </div>
                                                            <div>
                                                                <p className="font-bold text-white capitalize">{txn.type}</p>
                                                                <p className="text-xs text-gray-500">{new Date(txn.created_at).toLocaleString()}</p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className={`font-black ${txn.type === 'deposit' ? 'text-green-500' : 'text-red-500'}`}>
                                                                {txn.type === 'deposit' ? '+' : '-'}₹{txn.amount}
                                                            </p>
                                                            <span className={`text-[10px] font-bold uppercase ${
                                                                txn.status === 'completed' ? 'text-green-500' : txn.status === 'pending' ? 'text-amber-500' : 'text-red-500'
                                                            }`}>
                                                                {txn.status}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                                {transactions.length === 0 && (
                                                    <div className="p-12 text-center text-gray-500 italic">No transaction history.</div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'profile' && (
                                    <div className="max-w-2xl">
                                        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-3xl p-8 mb-6">
                                            <div className="flex flex-col md:flex-row items-center gap-8 mb-8 pb-8 border-b border-[#2a2a2a]">
                                                <div className="relative group">
                                                    <div className="w-32 h-32 rounded-full border-4 border-[#ff5722] p-1 bg-[#1a1a1a] relative z-10">
                                                        <img 
                                                            src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${user?.id}`} 
                                                            alt="Avatar" 
                                                            className="w-full h-full rounded-full bg-black/40"
                                                        />
                                                    </div>
                                                    <div className="absolute inset-0 bg-[#ff5722] rounded-full blur-2xl opacity-20 group-hover:opacity-40 transition-opacity" />
                                                </div>
                                                <div className="text-center md:text-left">
                                                    <h2 className="text-3xl font-black text-white italic tracking-tight mb-2 uppercase">
                                                        {profile?.username || 'Gamer'}
                                                    </h2>
                                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                                                        <span className="px-3 py-1 bg-white/5 rounded-full text-xs font-bold text-gray-400 border border-white/10 uppercase">
                                                            {profile?.role || 'Player'}
                                                        </span>
                                                        <span className="px-3 py-1 bg-[#ff5722]/10 rounded-full text-xs font-bold text-[#ff5722] border border-[#ff5722]/30 uppercase">
                                                            Verified
                                                        </span>
                                                        <span className="text-xs text-gray-500 font-bold uppercase tracking-widest">
                                                            ID: {user?.id?.substring(0, 8)}...
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Username</label>
                                                    {isEditing ? (
                                                        <input 
                                                            type="text"
                                                            value={editUsername}
                                                            onChange={(e) => setEditUsername(e.target.value)}
                                                            className="w-full bg-[#0d0d0d] border border-[#ff5722] p-4 rounded-2xl text-white font-bold outline-none ring-2 ring-[#ff5722]/20 transition-all"
                                                        />
                                                    ) : (
                                                        <div className="bg-[#0d0d0d] border border-[#2a2a2a] p-4 rounded-2xl text-white font-bold">
                                                            {profile?.username || '—'}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Email Address</label>
                                                    <div className="bg-[#0d0d0d] border border-[#2a2a2a] p-4 rounded-2xl text-white font-bold overflow-hidden text-ellipsis">
                                                        {user?.email}
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Joined Date</label>
                                                    <div className="bg-[#0d0d0d] border border-[#2a2a2a] p-4 rounded-2xl text-white font-bold">
                                                        {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Phone Number</label>
                                                    <div className="bg-[#0d0d0d] border border-[#2a2a2a] p-4 rounded-2xl text-white font-bold italic text-gray-600">
                                                        Not provided
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-8 flex justify-end gap-4">
                                                {isEditing ? (
                                                    <>
                                                        <button 
                                                            onClick={() => setIsEditing(false)}
                                                            className="px-8 py-3 bg-white/5 hover:bg-white/10 text-white rounded-2xl font-black uppercase italic tracking-widest transition-all border border-white/10"
                                                        >
                                                            Cancel
                                                        </button>
                                                        <button 
                                                            onClick={handleSaveProfile}
                                                            disabled={isSaving}
                                                            className="px-8 py-3 bg-[#ff5722] hover:bg-[#ff6b3d] text-white rounded-2xl font-black uppercase italic tracking-widest transition-all shadow-lg shadow-[#ff5722]/20 disabled:opacity-50"
                                                        >
                                                            {isSaving ? 'Saving...' : 'Save Profile'}
                                                        </button>
                                                    </>
                                                ) : (
                                                    <button 
                                                        onClick={() => setIsEditing(true)}
                                                        className="px-8 py-3 bg-[#ff5722] hover:bg-[#ff6b3d] text-white rounded-2xl font-black uppercase italic tracking-widest transition-all shadow-lg shadow-[#ff5722]/20"
                                                    >
                                                        Edit Profile
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}
