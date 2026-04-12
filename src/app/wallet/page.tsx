'use client'

import { useState, useEffect } from 'react'
import { Wallet, Plus, Minus, History, Filter, ArrowUpRight, ArrowDownRight, Clock, CheckCircle2, XCircle, Search, Copy, Check, Upload } from 'lucide-react'
import { getWalletBalance, getWalletStats, getTransactionHistory, createDepositRequest, createWithdrawalRequest, type Transaction } from '@/lib/wallet-actions'
import { createClient } from '@/lib/supabase/client'
import { Navbar } from '@/components/navbar'
import { Footer } from '@/components/footer'


export default function WalletPage() {
    const [balance, setBalance] = useState(0)
    const [stats, setStats] = useState({ totalDeposits: 0, totalWithdrawals: 0 })
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<'history' | 'add' | 'withdraw'>('history')
    const [viewTab, setViewTab] = useState<'deposits' | 'withdrawals' | 'all'>('all')
    const [searchQuery, setSearchQuery] = useState('')

    // Form states
    const [amount, setAmount] = useState('')
    const [proofUrl, setProofUrl] = useState('')
    const [txnRef, setTxnRef] = useState('')
    const [bankDetails, setBankDetails] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        loadData()

        // Set up real-time subscription
        const supabase = createClient()
        const transactionsChannel = supabase
            .channel('wallet-updates')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'wallet_transactions' },
                () => {
                    console.log('Transaction update detected')
                    loadData()
                }
            )
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'user_wallets' },
                () => {
                    console.log('Wallet balance update detected')
                    loadData()
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(transactionsChannel)
        }
    }, [])

    const loadData = async () => {
        setLoading(true)
        const [balRes, statsRes, histRes] = await Promise.all([
            getWalletBalance(),
            getWalletStats(),
            getTransactionHistory()
        ])

        if (balRes.data) setBalance(balRes.data.balance)
        if (statsRes) setStats({ totalDeposits: statsRes.totalDeposits, totalWithdrawals: statsRes.totalWithdrawals })
        if (histRes.data) setTransactions(histRes.data)
        setLoading(false)
    }

    const handleDeposit = async (e: React.FormEvent) => {
        e.preventDefault()
        const depAmount = parseFloat(amount)
        if (depAmount < 10) return setMessage({ type: 'error', text: 'Minimum deposit ₹10' })

        setIsSubmitting(true)
        const res = await createDepositRequest(depAmount, proofUrl, txnRef)
        if (res.success) {
            setMessage({ type: 'success', text: 'Deposit request submitted! Admin will verify soon.' })
            setAmount('')
            setProofUrl('')
            setTxnRef('')
            setActiveTab('history')
            await loadData()
        } else {
            setMessage({ type: 'error', text: res.error || 'Failed to submit request' })
        }
        setIsSubmitting(false)
    }

    const handleWithdraw = async (e: React.FormEvent) => {
        e.preventDefault()
        const withAmount = parseFloat(amount)
        if (withAmount < 10) return setMessage({ type: 'error', text: 'Minimum withdrawal ₹10' })
        if (withAmount > balance) return setMessage({ type: 'error', text: 'Insufficient balance' })

        setIsSubmitting(true)
        const res = await createWithdrawalRequest(withAmount, bankDetails)
        if (res.success) {
            setMessage({ type: 'success', text: 'Withdrawal request submitted!' })
            setAmount('')
            setBankDetails('')
            setActiveTab('history')
            await loadData()
        } else {
            setMessage({ type: 'error', text: res.error || 'Failed to submit request' })
        }
        setIsSubmitting(false)
    }

    const filteredTransactions = transactions.filter(t => {
        const matchesView =
            viewTab === 'all' ||
            (viewTab === 'deposits' && t.type === 'deposit') ||
            (viewTab === 'withdrawals' && t.type === 'withdrawal')

        const matchesSearch = t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (t.transaction_ref?.toLowerCase() || '').includes(searchQuery.toLowerCase())

        return matchesView && matchesSearch
    })

    const copyUpi = () => {
        navigator.clipboard.writeText('kartiksinghal844-1@okicici')
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="min-h-screen bg-[#0d0d0d] text-white flex flex-col">
            <Navbar />

            <main className="flex-1 container mx-auto px-4 py-8 max-w-6xl">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                    <div>
                        <h1 className="text-4xl font-black italic tracking-tighter text-[#ff5722] mb-2 uppercase">My Wallet</h1>
                        <p className="text-gray-400">Manage your funds and track your earnings.</p>
                    </div>
                    <div className="flex gap-4">
                        <button
                            onClick={() => { setActiveTab('add'); setMessage(null); }}
                            className="bg-[#ff5722] hover:bg-[#f4511e] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all hover:scale-105"
                        >
                            <Plus className="w-5 h-5" /> Add Money
                        </button>
                        <button
                            onClick={() => { setActiveTab('withdraw'); setMessage(null); }}
                            className="bg-[#2a2a2a] hover:bg-[#333] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 border border-[#3a3a3a] transition-all hover:scale-105"
                        >
                            <Minus className="w-5 h-5" /> Withdraw
                        </button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="bg-[#1a1a1a] p-8 rounded-2xl border border-[#333] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Wallet className="w-20 h-20 text-[#ff5722]" />
                        </div>
                        <p className="text-gray-400 font-bold uppercase tracking-wider text-xs mb-1">Available Balance</p>
                        <h3 className="text-5xl font-black text-white">₹{balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</h3>
                    </div>

                    <div className="bg-[#1a1a1a] p-8 rounded-2xl border border-[#333] shadow-2xl">
                        <div className="flex items-center gap-3 text-green-500 mb-2">
                            <ArrowUpRight className="w-5 h-5" />
                            <p className="font-bold uppercase tracking-wider text-xs">Total Deposited</p>
                        </div>
                        <h3 className="text-3xl font-black text-white">₹{stats.totalDeposits.toLocaleString('en-IN')}</h3>
                    </div>

                    <div className="bg-[#1a1a1a] p-8 rounded-2xl border border-[#333] shadow-2xl">
                        <div className="flex items-center gap-3 text-red-500 mb-2">
                            <ArrowDownRight className="w-5 h-5" />
                            <p className="font-bold uppercase tracking-wider text-xs">Total Withdrawn</p>
                        </div>
                        <h3 className="text-3xl font-black text-white">₹{stats.totalWithdrawals.toLocaleString('en-IN')}</h3>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                    {/* Left Column: Forms */}
                    <div className="lg:col-span-1 space-y-6">
                        {(activeTab === 'add' || activeTab === 'withdraw') && (
                            <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#ff5722]/30 shadow-[0_0_30px_rgba(255,87,34,0.1)] sticky top-24">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-xl font-black uppercase italic text-white">
                                        {activeTab === 'add' ? 'Add Funds' : 'Withdraw Funds'}
                                    </h2>
                                    <button onClick={() => setActiveTab('history')} className="text-gray-500 hover:text-white transition-colors">
                                        <History className="w-5 h-5" />
                                    </button>
                                </div>

                                <form onSubmit={activeTab === 'add' ? handleDeposit : handleWithdraw} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Amount (₹)</label>
                                        <input
                                            type="number"
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            placeholder="Min ₹10"
                                            className="w-full bg-[#0d0d0d] border border-[#333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff5722] transition-colors font-bold text-lg [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                            required
                                        />
                                    </div>

                                    {activeTab === 'add' ? (
                                        <>
                                            <div className="bg-[#0d0d0d] p-4 rounded-xl border border-[#333] space-y-4">
                                                <p className="text-xs text-gray-400 leading-relaxed font-medium">
                                                    Scan the QR code or transfer the amount to our official UPI ID and upload the screenshot below.
                                                </p>

                                                {/* QR Code Container */}
                                                <div className="flex justify-center bg-white p-4 rounded-xl w-48 h-48 mx-auto relative overflow-hidden">
                                                    <img 
                                                        src="/images/qrimage.png" 
                                                        alt="Payment QR Code" 
                                                        className="w-full h-full object-contain" 
                                                    />
                                                </div>

                                                <div className="flex items-center gap-2 bg-[#1a1a1a] p-3 rounded-lg border border-[#333]">
                                                    <code className="flex-1 text-[#ff5722] font-black text-sm break-all">kartiksinghal844-1@okicici</code>
                                                    <button type="button" onClick={copyUpi} className="p-2 hover:bg-[#2a2a2a] rounded-lg transition-colors shrink-0">
                                                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-gray-400" />}
                                                    </button>
                                                </div>

                                                {/* How to Pay Instructions */}
                                                <div className="bg-[#1a1500] p-4 rounded-xl border border-yellow-600/30">
                                                    <h4 className="flex items-center gap-2 font-bold text-yellow-500 mb-3 text-sm">
                                                        <span>📱</span> How to pay:
                                                    </h4>
                                                    <ul className="text-gray-300 text-sm space-y-2 font-medium">
                                                        <li>1. Open GPay / PhonePe / Paytm</li>
                                                        <li>2. Scan this QR code or pay to UPI ID above</li>
                                                        <li>3. Pay exactly <span className="font-bold text-white">₹{amount || '10'}</span></li>
                                                        <li>4. Note your <span className="font-bold text-yellow-500">UPI Reference ID</span></li>
                                                    </ul>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Transaction Ref / UTR</label>
                                                <input
                                                    type="text"
                                                    value={txnRef}
                                                    onChange={(e) => setTxnRef(e.target.value)}
                                                    placeholder="12 digit UTR Number"
                                                    className="w-full bg-[#0d0d0d] border border-[#333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff5722] transition-colors"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Proof Link (Screenshot)</label>
                                                <input
                                                    type="text"
                                                    value={proofUrl}
                                                    onChange={(e) => setProofUrl(e.target.value)}
                                                    placeholder="URL to your payment screenshot"
                                                    className="w-full bg-[#0d0d0d] border border-[#333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff5722] transition-colors"
                                                />
                                                <p className="text-[10px] text-gray-500 mt-1 italic">Use hosts like imgbb.com or imgur.com to upload screenshot and paste link here.</p>
                                            </div>
                                        </>
                                    ) : (
                                        <div>
                                            <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Withdrawal Details</label>
                                            <textarea
                                                value={bankDetails}
                                                onChange={(e) => setBankDetails(e.target.value)}
                                                placeholder="Enter UPI ID or Bank Details (A/C No, IFSC, Name)"
                                                rows={4}
                                                className="w-full bg-[#0d0d0d] border border-[#333] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#ff5722] transition-colors resize-none"
                                                required
                                            />
                                        </div>
                                    )}

                                    {message && (
                                        <div className={`p-4 rounded-xl text-sm font-bold flex items-center gap-3 ${message.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'
                                            }`}>
                                            {message.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <XCircle className="w-5 h-5 shrink-0" />}
                                            {message.text}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full bg-[#ff5722] hover:bg-[#f4511e] text-white py-4 rounded-xl font-black uppercase italic tracking-widest disabled:opacity-50 transition-all hover:shadow-[0_0_20px_rgba(255,87,34,0.3)]"
                                    >
                                        {isSubmitting ? 'Submitting...' : activeTab === 'add' ? 'Submit Deposit' : 'Request Withdrawal'}
                                    </button>
                                </form>
                            </div>
                        )}

                        <div className="bg-[#1a1a1a] p-6 rounded-2xl border border-[#333]">
                            <h3 className="text-sm font-black uppercase text-white mb-4">Quick Tips</h3>
                            <ul className="space-y-3 text-xs text-gray-400 font-medium leading-relaxed">
                                <li className="flex gap-2"><div className="w-1 h-1 rounded-full bg-[#ff5722] mt-1.5 shrink-0" /> Deposits are usually verified within 30 minutes.</li>
                                <li className="flex gap-2"><div className="w-1 h-1 rounded-full bg-[#ff5722] mt-1.5 shrink-0" /> Withdrawals are processed twice daily (10AM & 6PM).</li>
                                <li className="flex gap-2"><div className="w-1 h-1 rounded-full bg-[#ff5722] mt-1.5 shrink-0" /> Minimum amount for any transaction is ₹10.</li>
                            </ul>
                        </div>
                    </div>

                    {/* Right Column: Transaction History */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-[#1a1a1a] rounded-2xl border border-[#333] overflow-hidden">
                            <div className="p-6 border-b border-[#333] flex flex-col md:flex-row justify-between gap-4">
                                <div className="flex bg-[#0d0d0d] p-1 rounded-xl border border-[#333]">
                                    <button
                                        onClick={() => setViewTab('all')}
                                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${viewTab === 'all' ? 'bg-[#ff5722] text-white shadow-lg' : 'text-gray-500 hover:text-white'
                                            }`}
                                    >
                                        All History
                                    </button>
                                    <button
                                        onClick={() => setViewTab('deposits')}
                                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${viewTab === 'deposits' ? 'bg-green-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'
                                            }`}
                                    >
                                        Deposits
                                    </button>
                                    <button
                                        onClick={() => setViewTab('withdrawals')}
                                        className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-all ${viewTab === 'withdrawals' ? 'bg-red-600 text-white shadow-lg' : 'text-gray-500 hover:text-white'
                                            }`}
                                    >
                                        Withdrawals
                                    </button>
                                </div>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                                    <input
                                        type="text"
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        placeholder="Search TXN ID..."
                                        className="bg-[#0d0d0d] border border-[#333] rounded-xl pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-[#ff5722] w-full md:w-64"
                                    />
                                </div>
                            </div>

                            {/* Section Title */}
                            <div className="px-6 py-3 bg-[#0d0d0d]/50 border-b border-[#333]">
                                <h3 className={`text-sm font-black uppercase italic tracking-wider ${viewTab === 'deposits' ? 'text-green-500' :
                                    viewTab === 'withdrawals' ? 'text-red-500' :
                                        'text-[#ff5722]'
                                    }`}>
                                    {viewTab === 'deposits' ? '💰 Deposit History' :
                                        viewTab === 'withdrawals' ? '💸 Withdrawal History' :
                                            '📊 All Transactions'}
                                </h3>
                            </div>

                            {/* Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-[#0d0d0d] border-b border-[#333]">
                                            <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest">Transaction</th>
                                            <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest">Type</th>
                                            <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest text-right">Amount</th>
                                            <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest text-center">Status</th>
                                            <th className="px-6 py-4 text-[10px] font-black uppercase text-gray-500 tracking-widest">Date</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#333]">
                                        {loading ? (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-20 text-center">
                                                    <div className="flex flex-col items-center gap-2">
                                                        <div className="w-8 h-8 border-2 border-[#ff5722] border-t-transparent rounded-full animate-spin" />
                                                        <p className="text-sm font-bold text-gray-500 uppercase italic">Syncing History...</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : filteredTransactions.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-6 py-20 text-center">
                                                    <div className="flex flex-col items-center gap-3 opacity-30">
                                                        <History className="w-12 h-12" />
                                                        <p className="text-sm font-bold uppercase tracking-widest">No Transactions Found</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : filteredTransactions.map((txn) => (
                                            <tr key={txn.id} className="hover:bg-white/[0.02] transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-bold font-mono text-gray-300 group-hover:text-white">#{txn.id.slice(0, 8)}</span>
                                                        {txn.rejection_reason && (
                                                            <span className="text-[10px] text-red-500 font-bold mt-1 max-w-[150px] truncate" title={txn.rejection_reason}>
                                                                Reason: {txn.rejection_reason}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        {txn.type === 'deposit' ? (
                                                            <div className="w-2 h-2 rounded-full bg-green-500" />
                                                        ) : (
                                                            <div className="w-2 h-2 rounded-full bg-red-500" />
                                                        )}
                                                        <span className="text-xs font-black uppercase italic tracking-tighter">
                                                            {txn.type}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right font-black text-sm">
                                                    <span className={txn.type === 'deposit' ? 'text-green-500' : 'text-red-500'}>
                                                        {txn.type === 'deposit' ? '+' : '-'}₹{txn.amount}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-center">
                                                        {txn.status === 'completed' && (
                                                            <span className="px-2 py-1 bg-green-500/10 text-green-500 rounded text-[10px] font-black uppercase flex items-center gap-1">
                                                                <CheckCircle2 className="w-3 h-3" /> Approved
                                                            </span>
                                                        )}
                                                        {txn.status === 'pending' && (
                                                            <span className="px-2 py-1 bg-yellow-500/10 text-yellow-500 rounded text-[10px] font-black uppercase flex items-center gap-1">
                                                                <Clock className="w-3 h-3" /> Pending
                                                            </span>
                                                        )}
                                                        {txn.status === 'failed' && (
                                                            <span className="px-2 py-1 bg-red-500/10 text-red-500 rounded text-[10px] font-black uppercase flex items-center gap-1">
                                                                <XCircle className="w-3 h-3" /> Rejected
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-[10px] font-bold text-gray-500 group-hover:text-gray-300 transition-colors uppercase">
                                                        {new Date(txn.created_at).toLocaleDateString()} <br />
                                                        {new Date(txn.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            <Footer />
        </div>
    )
}
