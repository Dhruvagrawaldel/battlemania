'use client'

import { useState, useEffect } from 'react'
import { AdminLayout } from '@/components/admin/admin-layout'
import { Check, X, Search, Filter, Loader2 } from 'lucide-react'
import { getPendingTransactions, approveDeposit, rejectTransaction, processWithdrawal } from '@/lib/admin-actions'

export default function AdminWalletPage() {
    const [transactions, setTransactions] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [processingId, setProcessingId] = useState<string | null>(null)
    const [filter, setFilter] = useState<'all' | 'deposit' | 'withdrawal'>('all')

    const loadTransactions = async () => {
        setIsLoading(true)
        const data = await getPendingTransactions()
        setTransactions(data)
        setIsLoading(false)
    }

    useEffect(() => {
        loadTransactions()
    }, [])

    const handleApprove = async (txn: any) => {
        if (!confirm(`Are you sure you want to approve this ${txn.type}?`)) return

        setProcessingId(txn.id)
        let result
        if (txn.type === 'deposit') {
            result = await approveDeposit(txn.id, 'Approved by admin')
        } else {
            result = await processWithdrawal(txn.id, 'Processed by admin')
        }

        if (result.success) {
            await loadTransactions()
        } else {
            alert('Error: ' + result.error)
        }
        setProcessingId(null)
    }

    const handleReject = async (txn: any) => {
        const reason = prompt('Enter rejection reason:', 'Invalid transaction')
        if (!reason) return

        setProcessingId(txn.id)
        let result
        if (txn.type === 'deposit') {
            result = await rejectTransaction(txn.id, reason)
        } else {
            result = await rejectTransaction(txn.id, reason)
        }

        if (result.success) {
            await loadTransactions()
        } else {
            alert('Error: ' + result.error)
        }
        setProcessingId(null)
    }

    const filteredTransactions = transactions.filter(t => filter === 'all' || t.type === filter)

    return (
        <AdminLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-black text-white mb-2">Wallet Requests</h1>
                        <p className="text-gray-400">Manage deposit and withdrawal requests</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setFilter('all')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${filter === 'all' ? 'bg-[#ff5722] text-white' : 'bg-[#2a2a2a] text-gray-400 hover:text-white'}`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setFilter('deposit')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${filter === 'deposit' ? 'bg-green-500/20 text-green-400 border border-green-500/50' : 'bg-[#2a2a2a] text-gray-400 hover:text-white'}`}
                        >
                            Deposits
                        </button>
                        <button
                            onClick={() => setFilter('withdrawal')}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${filter === 'withdrawal' ? 'bg-red-500/20 text-red-400 border border-red-500/50' : 'bg-[#2a2a2a] text-gray-400 hover:text-white'}`}
                        >
                            Withdrawals
                        </button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-8 h-8 text-[#ff5722] animate-spin" />
                    </div>
                ) : (
                    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-[#0d0d0d]">
                                    <tr>
                                        <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">User</th>
                                        <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Type</th>
                                        <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Amount</th>
                                        <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Details</th>
                                        <th className="text-left py-4 px-6 text-xs font-bold text-gray-400 uppercase">Date</th>
                                        <th className="text-right py-4 px-6 text-xs font-bold text-gray-400 uppercase">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#2a2a2a]">
                                    {filteredTransactions.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="py-8 text-center text-gray-500">
                                                No pending requests found
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredTransactions.map((txn) => (
                                            <tr key={txn.id} className="hover:bg-[#2a2a2a]/30 transition-colors">
                                                <td className="py-4 px-6">
                                                    <div>
                                                        <p className="font-bold text-white">{txn.user_name}</p>
                                                        <p className="text-xs text-gray-500">{txn.user_id.substring(0, 8)}...</p>
                                                    </div>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${txn.type === 'deposit'
                                                        ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                                                        : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                                        }`}>
                                                        {txn.type.toUpperCase()}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <span className="text-lg font-black text-white">₹{txn.amount}</span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    {txn.upi_id && (
                                                        <div className="text-sm">
                                                            <span className="text-gray-500">UPI: </span>
                                                            <span className="text-gray-300 font-mono">{txn.upi_id}</span>
                                                        </div>
                                                    )}
                                                    {txn.transaction_ref && (
                                                        <div className="text-sm">
                                                            <span className="text-gray-500">Ref: </span>
                                                            <span className="text-gray-300 font-mono">{txn.transaction_ref}</span>
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="py-4 px-6 text-sm text-gray-400">
                                                    {new Date(txn.created_at).toLocaleDateString()}
                                                    <br />
                                                    {new Date(txn.created_at).toLocaleTimeString()}
                                                </td>
                                                <td className="py-4 px-6">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => handleReject(txn)}
                                                            disabled={processingId === txn.id}
                                                            className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20 transition-colors disabled:opacity-50"
                                                            title="Reject"
                                                        >
                                                            {processingId === txn.id ? (
                                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                            ) : (
                                                                <X className="w-5 h-5" />
                                                            )}
                                                        </button>
                                                        <button
                                                            onClick={() => handleApprove(txn)}
                                                            disabled={processingId === txn.id}
                                                            className="p-2 rounded-lg bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20 transition-colors disabled:opacity-50"
                                                            title="Approve"
                                                        >
                                                            {processingId === txn.id ? (
                                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                            ) : (
                                                                <Check className="w-5 h-5" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    )
}
