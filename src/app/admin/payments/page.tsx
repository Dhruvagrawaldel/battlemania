'use client'

import { useState, useEffect } from 'react'
import { AdminLayout } from '@/components/admin/admin-layout'
import { Check, X, Search, Filter, Loader2, Wallet, ArrowUpRight, ArrowDownRight, IndianRupee, Eye, ExternalLink, Mail, User, Clock, AlertCircle, TrendingUp } from 'lucide-react'
import { getTransactions, getPaymentStats, approveDeposit, rejectTransaction, processWithdrawal } from '@/lib/admin-actions'
import { createClient } from '@/lib/supabase/client'
import { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

export type WalletTransactionBase = {
    id: string
    user_id: string
    amount: number
    type: string
    created_at: string
}

export type WalletTransaction = WalletTransactionBase & {
    status: string
    updated_at?: string | null
    transaction_ref?: string | null
    image_url?: string | null
    notes?: string | null
    rejection_reason?: string | null
    processed_by?: string | null
    user_name?: string
    user_email?: string
    user_avatar?: string
    proof_url?: string
    upi_id?: string
}

export type PaymentStats = {
    pendingDepositsCount: number
    pendingDepositsAmount: number
    pendingWithdrawalsCount: number
    pendingWithdrawalsAmount: number
    todayApprovedCount: number
    todayRevenue: number
    totalApprovedCount: number
    totalRevenue: number
}

export default function AdminPaymentsPage() {
    const [transactions, setTransactions] = useState<WalletTransaction[]>([])
    const [stats, setStats] = useState<PaymentStats | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isActionLoading, setIsActionLoading] = useState(false)
    const [filter, setFilter] = useState('all')
    const [typeFilter, setTypeFilter] = useState('all')
    const [searchQuery, setSearchQuery] = useState('')

    // Modal states
    const [selectedTransaction, setSelectedTransaction] = useState<WalletTransaction | null>(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [adminNotes, setAdminNotes] = useState('')
    const [rejectionReason, setRejectionReason] = useState('')
    const [isRejecting, setIsRejecting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [subscriptionStatus, setSubscriptionStatus] = useState<string>('connecting')

    useEffect(() => {
        let isMounted = true

        const loadInitialData = async () => {
            try {
                const [txns, metrics] = await Promise.all([
                    getTransactions(),
                    getPaymentStats()
                ])
                if (isMounted) {
                    setTransactions(txns)
                    setStats(metrics)
                    setError(null)
                }
            } catch (err) {
                if (isMounted) {
                    setError('Failed to load transactions')
                    console.error('Error loading data:', err)
                }
            } finally {
                if (isMounted) setIsLoading(false)
            }
        }

        loadInitialData()

        const supabase = createClient()

        const channel = supabase
            .channel('admin-payments-channel')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'wallet_transactions' },
                (payload: RealtimePostgresChangesPayload<Record<string, unknown>>) => {
                    console.log('Real-time change detected:', payload)
                    loadData(true)
                }
            )
            .subscribe((status: string) => {
                console.log('Subscription status:', status)
                setSubscriptionStatus(status)
            })

        return () => {
            isMounted = false
            supabase.removeChannel(channel)
        }
    }, [])


    const loadData = async (isBackground = false) => {
        try {
            const [txns, metrics] = await Promise.all([
                getTransactions(),
                getPaymentStats()
            ])
            setTransactions(txns)
            setStats(metrics)
            setError(null)
        } catch (err) {
            console.error('Error loading data:', err)
            if (!isBackground) {
                setError('Failed to refresh transactions')
            }
        }
    }


    const handleApprove = async (txn: WalletTransaction) => {
        setIsActionLoading(true)
        let res
        if (txn.type === 'deposit') {
            res = await approveDeposit(txn.id, adminNotes || 'Approved by admin')
        } else {
            res = await processWithdrawal(txn.id, adminNotes || 'Processed by admin')
        }

        if (res.success) {
            await loadData()
            setIsModalOpen(false)
            setAdminNotes('')
        } else {
            alert(res.error)
        }
        setIsActionLoading(false)
    }

    const handleReject = async (id: string) => {
        if (!rejectionReason) return alert('Please provide a reason for rejection')
        setIsActionLoading(true)
        const res = await rejectTransaction(id, rejectionReason)
        if (res.success) {
            await loadData()
            setIsModalOpen(false)
            setRejectionReason('')
            setIsRejecting(false)
        } else {
            alert(res.error)
        }
        setIsActionLoading(false)
    }

    const filteredTransactions = transactions.filter(t => {
        const matchesStatus = filter === 'all' || t.status === filter
        const matchesType = typeFilter === 'all' || t.type === typeFilter
        const searchLower = searchQuery.toLowerCase()
        const matchesSearch =
            t.user_name?.toLowerCase().includes(searchLower) ||
            (t.id?.toLowerCase().includes(searchLower)) ||
            (t.transaction_ref?.toLowerCase().includes(searchLower))

        return matchesStatus && matchesType && matchesSearch
    })

    return (
        <AdminLayout>
            <div className="space-y-8 p-4">
                {/* Error Alert */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                        <p className="text-sm text-red-500 font-medium">{error}</p>
                        <button onClick={() => setError(null)} className="ml-auto text-red-500 hover:text-white">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl font-black italic tracking-tighter text-[#ff5722] uppercase">Payment Management</h1>
                            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[9px] font-black uppercase tracking-widest ${subscriptionStatus === 'SUBSCRIBED'
                                ? 'bg-green-500/10 text-green-500 border-green-500/20'
                                : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20 animate-pulse'
                                }`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${subscriptionStatus === 'SUBSCRIBED' ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-yellow-500'}`} />
                                {subscriptionStatus === 'SUBSCRIBED' ? 'Live' : 'Connecting...'}
                            </div>
                        </div>
                        <p className="text-gray-400 text-sm font-medium">Monitor and process platform-wide financial transactions.</p>
                    </div>
                    <div className="flex bg-[#1a1a1a] p-1 rounded-xl border border-[#333]">
                        {['all', 'pending', 'completed', 'failed'].map((s) => (
                            <button
                                key={s}
                                onClick={() => setFilter(s)}
                                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${filter === s ? 'bg-[#ff5722] text-white' : 'text-gray-500 hover:text-white'
                                    }`}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Dashboard Stats */}
                {!isLoading && stats && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#333] shadow-xl">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-yellow-500/10 rounded-xl border border-yellow-500/20">
                                    <Clock className="w-5 h-5 text-yellow-500" />
                                </div>
                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Pending</span>
                            </div>
                            <div className="space-y-3">
                                <div>
                                    <h3 className="text-xl font-black text-white px-1">₹{stats.pendingDepositsAmount.toLocaleString()}</h3>
                                    <p className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter ml-1">Deposits ({stats.pendingDepositsCount})</p>
                                </div>
                                <div className="pt-2 border-t border-[#333]">
                                    <h3 className="text-xl font-black text-white px-1">₹{stats.pendingWithdrawalsAmount.toLocaleString()}</h3>
                                    <p className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter ml-1">Withdrawals ({stats.pendingWithdrawalsCount})</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#333] shadow-xl">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-green-500/10 rounded-xl border border-green-500/20">
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                </div>
                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Approved Today</span>
                            </div>
                            <h3 className="text-2xl font-black text-white">₹{stats.todayRevenue.toLocaleString()}</h3>
                            <p className="text-xs text-gray-500 mt-1 font-bold">{stats.todayApprovedCount} transactions processed</p>
                            <div className="mt-4 pt-4 border-t border-[#333]">
                                <p className="text-[10px] font-black text-green-500 uppercase tracking-widest">Revenue Today</p>
                                <p className="text-lg font-black text-white mt-1">₹{(stats.todayRevenue * 0.05).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                            </div>
                        </div>

                        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#333] shadow-xl relative overflow-hidden group">
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                                    <IndianRupee className="w-5 h-5 text-blue-500" />
                                </div>
                                <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Total Approved</span>
                            </div>
                            <h3 className="text-2xl font-black text-white">₹{stats.totalRevenue.toLocaleString()}</h3>
                            <p className="text-xs text-gray-500 mt-1 font-bold">{stats.totalApprovedCount} all-time processed</p>
                            <div className="mt-4 pt-4 border-t border-[#333]">
                                <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Total Net Revenue</p>
                                <p className="text-lg font-black text-white mt-1">₹{(stats.totalRevenue * 0.05).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                            </div>
                        </div>

                        <div className="bg-[#ff5722]/10 p-6 rounded-2xl border border-[#ff5722]/30 shadow-xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <TrendingUp className="w-16 h-16 text-[#ff5722]" />
                            </div>
                            <div className="flex justify-between items-start mb-4">
                                <div className="p-3 bg-[#ff5722]/20 rounded-xl border border-[#ff5722]/30">
                                    <Wallet className="w-5 h-5 text-[#ff5722]" />
                                </div>
                                <span className="text-[10px] font-black text-[#ff5722] uppercase tracking-widest">Current Profit (5%)</span>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Today</p>
                                    <h3 className="text-2xl font-black text-white">₹{(stats.todayRevenue * 0.05).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                                </div>
                                <div className="pt-2 border-t border-[#ff5722]/20">
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">All Time</p>
                                    <h3 className="text-xl font-black text-white/80">₹{(stats.totalRevenue * 0.05).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h3>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters & Table */}
                <div className="bg-[#1a1a1a] rounded-2xl border border-[#333] overflow-hidden shadow-2xl">
                    <div className="p-6 border-b border-[#333] flex flex-col md:flex-row justify-between gap-6 bg-[#1a1a1a]">
                        <div className="flex items-center gap-4">
                            <div className="flex bg-[#0d0d0d] p-1 rounded-xl border border-[#333]">
                                {['all', 'deposit', 'withdrawal'].map((t) => (
                                    <button
                                        key={t}
                                        onClick={() => setTypeFilter(t)}
                                        className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${typeFilter === t ? 'bg-[#ff5722] text-white shadow-lg' : 'text-gray-500 hover:text-white'
                                            }`}
                                    >
                                        {t}s
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by name, email or Transaction ID..."
                                className="w-full bg-[#0d0d0d] border border-[#333] rounded-xl pl-12 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#ff5722] transition-colors font-medium"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-[#0d0d0d] border-b border-[#333]">
                                <tr>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest">Transaction / User</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest">Type</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest">Amount</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest">Details</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest">Status</th>
                                    <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#333]">
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-20 text-center">
                                            <div className="flex flex-col items-center gap-4">
                                                <Loader2 className="w-10 h-10 text-[#ff5722] animate-spin" />
                                                <p className="text-xs font-black uppercase italic text-gray-500 tracking-widest">Fetching Platform Activity...</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredTransactions.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-20 text-center">
                                            <div className="flex flex-col items-center gap-4 opacity-30">
                                                <AlertCircle className="w-16 h-16" />
                                                <p className="text-sm font-black uppercase tracking-widest">No Transactions Found</p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : filteredTransactions.map((txn) => (
                                    <tr key={txn.id} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-[#333] rounded-full flex items-center justify-center font-bold text-[#ff5722] border border-[#444]">
                                                    {txn.user_name?.[0]?.toUpperCase() || 'U'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-white">{txn.user_name}</p>
                                                    <p className="text-[10px] font-bold text-gray-500 uppercase overflow-hidden max-w-[150px] truncate">#{txn.id.slice(0, 12)}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-tighter italic ${txn.type === 'deposit' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'
                                                }`}>
                                                {txn.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-6 font-black text-sm text-white">
                                            ₹{Number(txn.amount).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="space-y-1">
                                                {txn.type === 'deposit' ? (
                                                    txn.proof_url ? (
                                                        <button
                                                            onClick={() => { setSelectedTransaction(txn); setIsModalOpen(true); }}
                                                            className="flex items-center gap-2 text-[10px] font-black uppercase text-[#ff5722] hover:underline"
                                                        >
                                                            <Eye className="w-3 h-3" /> View Proof
                                                        </button>
                                                    ) : (
                                                        <span className="text-[10px] font-bold text-gray-500">No Proof</span>
                                                    )
                                                ) : (
                                                    <span className="text-[10px] font-bold text-gray-400 max-w-[120px] block truncate">
                                                        {txn.upi_id || 'Bank Payout'}
                                                    </span>
                                                )}
                                                <p className="text-[10px] text-gray-500 font-medium">
                                                    {new Date(txn.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6">
                                            <div className="flex items-center gap-2">
                                                {txn.status === 'completed' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                                                {txn.status === 'pending' && <Clock className="w-4 h-4 text-yellow-500" />}
                                                {txn.status === 'failed' && <XCircle className="w-4 h-4 text-red-500" />}
                                                <span className={`text-[10px] font-black uppercase italic ${txn.status === 'completed' ? 'text-green-500' : txn.status === 'pending' ? 'text-yellow-500' : 'text-red-500'
                                                    }`}>
                                                    {txn.status === 'completed' ? 'Approved' : txn.status === 'failed' ? 'Rejected' : txn.status}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-6 text-center">
                                            <button
                                                onClick={() => { setSelectedTransaction(txn); setIsModalOpen(true); }}
                                                className="p-3 bg-[#2a2a2a] hover:bg-[#333] text-white rounded-xl border border-[#3a3a3a] transition-all hover:scale-105"
                                            >
                                                <ArrowUpRight className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Detailed Transaction Modal */}
            {isModalOpen && selectedTransaction && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
                    <div className="relative w-full max-w-2xl bg-[#1a1a1a] rounded-3xl border border-[#333] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
                        <div className="p-6 border-b border-[#333] flex justify-between items-center">
                            <h2 className="text-xl font-black italic uppercase tracking-tighter text-[#ff5722]">Process Transaction</h2>
                            <button onClick={() => { setIsModalOpen(false); setIsRejecting(false); }} className="p-2 hover:bg-[#2a2a2a] rounded-xl transition-colors">
                                <X className="w-6 h-6 text-gray-500" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-8 space-y-8">
                            {/* User & Basic Info */}
                            <div className="flex items-center gap-6 bg-[#0d0d0d] p-6 rounded-2xl border border-[#333]">
                                <div className="w-16 h-16 bg-[#ff5722] rounded-2xl rotate-3 flex items-center justify-center text-2xl font-black">
                                    {selectedTransaction.user_name?.[0]?.toUpperCase()}
                                </div>
                                <div>
                                    <h3 className="text-lg font-black text-white uppercase">{selectedTransaction.user_name}</h3>
                                    <p className="text-xs font-bold text-gray-500 flex items-center gap-2">
                                        <Mail className="w-3 h-3" /> {selectedTransaction.user_email || 'No email registered'}
                                    </p>
                                    <p className="text-[10px] font-bold text-[#ff5722] uppercase tracking-widest mt-1 italic">
                                        ID: {selectedTransaction.id}
                                    </p>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">TXN Type</p>
                                    <p className="text-lg font-black uppercase italic text-white">{selectedTransaction.type}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Amount</p>
                                    <p className="text-2xl font-black text-green-500">₹{Number(selectedTransaction.amount).toLocaleString()}</p>
                                </div>
                            </div>

                            {/* Proof / Bank Details */}
                            {selectedTransaction.type === 'deposit' ? (
                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Payment Proof</p>
                                    {selectedTransaction.proof_url ? (
                                        <div className="relative aspect-video bg-[#0d0d0d] rounded-2xl border border-[#333] overflow-hidden group">
                                            <img
                                                src={selectedTransaction.proof_url}
                                                alt="Payment Proof"
                                                className="w-full h-full object-contain"
                                            />
                                            <a
                                                href={selectedTransaction.proof_url}
                                                target="_blank"
                                                className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 font-bold text-white text-sm"
                                            >
                                                <ExternalLink className="w-4 h-4" /> Open Full Image
                                            </a>
                                        </div>
                                    ) : (
                                        <div className="p-8 bg-[#0d0d0d] rounded-2xl border border-dashed border-[#333] text-center italic text-gray-500 font-bold uppercase tracking-widest text-xs">
                                            No proof submitted by user.
                                        </div>
                                    )}
                                    <div className="space-y-1">
                                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Transaction Reference (UTR)</p>
                                        <p className="text-sm font-mono text-white p-3 bg-[#0d0d0d] rounded-xl border border-[#333]">
                                            {selectedTransaction.transaction_ref || 'N/A'}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Bank / UPI Details</p>
                                    <div className="p-6 bg-[#0d0d0d] rounded-2xl border border-[#333]">
                                        <p className="text-sm font-bold text-white whitespace-pre-wrap leading-relaxed">
                                            {selectedTransaction.upi_id || 'No details provided'}
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Action Area */}
                            {selectedTransaction.status === 'pending' && (
                                <div className="space-y-6 pt-4 border-t border-[#333]">
                                    {!isRejecting ? (
                                        <div className="space-y-4">
                                            <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest">Approval Note (Optional)</label>
                                            <input
                                                type="text"
                                                value={adminNotes}
                                                onChange={(e) => setAdminNotes(e.target.value)}
                                                placeholder="Example: Verified, amount credited."
                                                className="w-full bg-[#0d0d0d] border border-[#333] rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-green-500 transition-colors"
                                            />
                                            <div className="grid grid-cols-2 gap-4">
                                                <button
                                                    onClick={() => setIsRejecting(true)}
                                                    className="py-4 rounded-xl border border-red-500/30 text-red-500 font-black uppercase italic tracking-widest hover:bg-red-500/10 transition-all"
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    onClick={() => handleApprove(selectedTransaction)}
                                                    disabled={isActionLoading}
                                                    className="py-4 bg-green-500 hover:bg-green-600 text-white rounded-xl font-black uppercase italic tracking-widest transition-all shadow-lg shadow-green-500/20"
                                                >
                                                    {isActionLoading ? 'Processing...' : 'Approve'}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="space-y-4 animate-in slide-in-from-bottom-2 duration-300">
                                            <label className="block text-[10px] font-black text-red-500 uppercase tracking-widest">Rejection Reason (REQUIRED)</label>
                                            <textarea
                                                value={rejectionReason}
                                                onChange={(e) => setRejectionReason(e.target.value)}
                                                placeholder="Please explain why the transaction is being rejected..."
                                                className="w-full bg-[#0d0d0d] border border-red-500/30 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500 transition-colors resize-none"
                                                rows={3}
                                                required
                                            />
                                            <div className="grid grid-cols-2 gap-4">
                                                <button
                                                    onClick={() => setIsRejecting(false)}
                                                    className="py-4 rounded-xl border border-[#333] text-gray-500 font-black uppercase italic tracking-widest hover:text-white transition-all"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    onClick={() => handleReject(selectedTransaction.id)}
                                                    disabled={isActionLoading || !rejectionReason}
                                                    className="py-4 bg-red-500 hover:bg-red-600 text-white rounded-xl font-black uppercase italic tracking-widest transition-all disabled:opacity-50"
                                                >
                                                    {isActionLoading ? 'Rejecting...' : 'Confirm Reject'}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Completed Status Display */}
                            {selectedTransaction.status !== 'pending' && (
                                <div className="p-6 bg-[#0d0d0d] rounded-2xl border border-[#333] flex flex-col items-center gap-4 text-center">
                                    <div className={selectedTransaction.status === 'completed' ? 'text-green-500' : 'text-red-500'}>
                                        {selectedTransaction.status === 'completed' ? <CheckCircle2 className="w-12 h-12" /> : <XCircle className="w-12 h-12" />}
                                    </div>
                                    <div>
                                        <h4 className="font-black uppercase italic text-white tracking-widest">
                                            Transaction {selectedTransaction.status === 'completed' ? 'Approved' : selectedTransaction.status === 'failed' ? 'Rejected' : selectedTransaction.status}
                                        </h4>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {selectedTransaction.notes || selectedTransaction.rejection_reason || 'No additional notes provided.'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    )
}

function CheckCircle2(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
            <path d="m9 12 2 2 4-4" />
        </svg>
    )
}

function XCircle(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="12" cy="12" r="10" />
            <path d="m15 9-6 6" />
            <path d="m9 9 6 6" />
        </svg>
    )
}
