'use client'

import { useState, useEffect } from 'react'
import { X, Wallet, Plus, Minus, Settings, History, Copy, Check } from 'lucide-react'
import { getWalletBalance, updateUpiId, createDepositRequest, createWithdrawalRequest, getTransactionHistory, type Transaction } from '@/lib/wallet-actions'

interface WalletModalProps {
    isOpen: boolean
    onClose: () => void
}

type TabType = 'deposit' | 'withdraw' | 'upi' | 'history'

export function WalletModal({ isOpen, onClose }: WalletModalProps) {
    const [activeTab, setActiveTab] = useState<TabType>('deposit')
    const [balance, setBalance] = useState(0)
    const [upiId, setUpiId] = useState('')
    const [newUpiId, setNewUpiId] = useState('')
    const [amount, setAmount] = useState('')
    const [proofUrl, setProofUrl] = useState('')
    const [txnRef, setTxnRef] = useState('')
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [copied, setCopied] = useState(false)



    const loadWalletData = async () => {
        const walletResult = await getWalletBalance()
        if (walletResult.data) {
            setBalance(walletResult.data.balance)
            setUpiId(walletResult.data.upi_id || '')
            setNewUpiId(walletResult.data.upi_id || '')
        }

        const transactionsResult = await getTransactionHistory()
        if (transactionsResult.data) {
            setTransactions(transactionsResult.data)
        }
    }

    useEffect(() => {
        if (isOpen) {
            loadWalletData()
        }
    }, [isOpen])

    const handleUpdateUpi = async () => {
        if (!newUpiId.trim()) {
            setMessage({ type: 'error', text: 'Please enter a UPI ID' })
            return
        }

        setIsLoading(true)
        setMessage(null)

        const result = await updateUpiId(newUpiId.trim())

        if (result.success) {
            setMessage({ type: 'success', text: 'UPI ID updated successfully!' })
            setUpiId(newUpiId.trim())
            await loadWalletData()
        } else {
            setMessage({ type: 'error', text: result.error || 'Failed to update UPI ID' })
        }

        setIsLoading(false)
    }

    const handleDeposit = async () => {
        const depositAmount = parseFloat(amount)

        if (!depositAmount || depositAmount < 100) {
            setMessage({ type: 'error', text: 'Minimum deposit is ₹100' })
            return
        }

        if (depositAmount > 50000) {
            setMessage({ type: 'error', text: 'Maximum deposit is ₹50,000' })
            return
        }

        setIsLoading(true)
        setMessage(null)

        const result = await createDepositRequest(depositAmount, proofUrl, txnRef)

        if (result.success) {
            setMessage({ type: 'success', text: 'Deposit request created! Admin will approve shortly.' })
            setAmount('')
            setProofUrl('')
            setTxnRef('')
            await loadWalletData()
        } else {
            setMessage({ type: 'error', text: result.error || 'Failed to create deposit request' })
        }

        setIsLoading(false)
    }

    const handleWithdraw = async () => {
        const withdrawAmount = parseFloat(amount)

        if (!withdrawAmount || withdrawAmount < 100) {
            setMessage({ type: 'error', text: 'Minimum withdrawal is ₹100' })
            return
        }

        if (withdrawAmount > balance) {
            setMessage({ type: 'error', text: 'Insufficient balance' })
            return
        }

        if (!upiId) {
            setMessage({ type: 'error', text: 'Please add your UPI ID first' })
            setActiveTab('upi')
            return
        }

        setIsLoading(true)
        setMessage(null)

        const result = await createWithdrawalRequest(withdrawAmount)

        if (result.success) {
            setMessage({ type: 'success', text: 'Withdrawal request submitted! Processing may take 24-48 hours.' })
            setAmount('')
            await loadWalletData()
        } else {
            setMessage({ type: 'error', text: result.error || 'Failed to create withdrawal request' })
        }

        setIsLoading(false)
    }

    const copyUpiId = () => {
        navigator.clipboard.writeText('kartiksinghal844-1@okicici')
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="relative w-full max-w-2xl bg-[#1a1a1a] rounded-2xl border-2 border-[#ff5722] shadow-[0_0_50px_rgba(255,87,34,0.3)] max-h-[90vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-[#3a3a3a]">
                    <div className="flex items-center gap-3">
                        <Wallet className="w-6 h-6 text-[#ff5722]" />
                        <h2 className="text-2xl font-bold text-white">My Wallet</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-[#2a2a2a] transition-colors"
                    >
                        <X className="w-6 h-6 text-gray-400" />
                    </button>
                </div>

                {/* Balance Display */}
                <div className="p-6 bg-gradient-to-r from-[#ff5722]/20 to-[#ff6b3d]/20 border-b border-[#3a3a3a]">
                    <p className="text-sm text-gray-400 mb-1">Available Balance</p>
                    <p className="text-4xl font-black text-white">₹{balance.toFixed(2)}</p>
                    {upiId && (
                        <p className="text-sm text-gray-400 mt-2">UPI: {upiId}</p>
                    )}
                </div>

                {/* Tabs */}
                <div className="flex overflow-x-auto whitespace-nowrap scrollbar-hide border-b border-[#3a3a3a] bg-[#0d0d0d]">
                    <button
                        onClick={() => { setActiveTab('deposit'); setMessage(null); }}
                        className={`flex-1 py-3 px-4 font-bold text-sm flex items-center justify-center gap-2 transition-all min-w-[120px] ${activeTab === 'deposit'
                            ? 'bg-[#ff5722] text-white'
                            : 'text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
                            }`}
                    >
                        <Plus className="w-4 h-4 flex-shrink-0" />
                        Add Money
                    </button>
                    <button
                        onClick={() => { setActiveTab('withdraw'); setMessage(null); }}
                        className={`flex-1 py-3 px-4 font-bold text-sm flex items-center justify-center gap-2 transition-all min-w-[120px] ${activeTab === 'withdraw'
                            ? 'bg-[#ff5722] text-white'
                            : 'text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
                            }`}
                    >
                        <Minus className="w-4 h-4 flex-shrink-0" />
                        Withdraw
                    </button>
                    <button
                        onClick={() => { setActiveTab('upi'); setMessage(null); }}
                        className={`flex-1 py-3 px-4 font-bold text-sm flex items-center justify-center gap-2 transition-all min-w-[120px] ${activeTab === 'upi'
                            ? 'bg-[#ff5722] text-white'
                            : 'text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
                            }`}
                    >
                        <Settings className="w-4 h-4 flex-shrink-0" />
                        UPI Settings
                    </button>
                    <button
                        onClick={() => { setActiveTab('history'); setMessage(null); }}
                        className={`flex-1 py-3 px-4 font-bold text-sm flex items-center justify-center gap-2 transition-all min-w-[120px] ${activeTab === 'history'
                            ? 'bg-[#ff5722] text-white'
                            : 'text-gray-400 hover:text-white hover:bg-[#2a2a2a]'
                            }`}
                    >
                        <History className="w-4 h-4 flex-shrink-0" />
                        History
                    </button>
                </div>

                {/* Content */}
                <div className="p-6 flex-1 overflow-y-auto">
                    {/* Deposit Tab */}
                    {activeTab === 'deposit' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-400 mb-2">
                                    Enter Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="100"
                                    min="100"
                                    max="50000"
                                    className="w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-white focus:border-[#ff5722] focus:outline-none"
                                />
                                <p className="text-xs text-gray-500 mt-1">Min: ₹100 | Max: ₹50,000</p>
                            </div>

                            <div className="flex gap-2">
                                {[500, 1000, 2000, 5000].map((preset) => (
                                    <button
                                        key={preset}
                                        onClick={() => setAmount(preset.toString())}
                                        className="flex-1 py-2 px-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-sm font-bold text-gray-400 hover:border-[#ff5722] hover:text-white transition-all"
                                    >
                                        ₹{preset}
                                    </button>
                                ))}
                            </div>

                            <div className="bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg p-4">
                                <p className="text-sm font-bold text-white mb-2">Payment Instructions:</p>
                                <p className="text-xs text-gray-400 mb-3">Send money to our UPI ID:</p>
                                <div className="flex items-center gap-2 bg-[#1a1a1a] p-3 rounded-lg">
                                    <code className="flex-1 text-[#ff5722] font-mono">kartiksinghal844-1@okicici</code>
                                    <button
                                        onClick={copyUpiId}
                                        className="p-2 hover:bg-[#2a2a2a] rounded transition-colors"
                                    >
                                        {copied ? (
                                            <Check className="w-4 h-4 text-green-500" />
                                        ) : (
                                            <Copy className="w-4 h-4 text-gray-400" />
                                        )}
                                    </button>
                                </div>
                                <p className="text-xs text-gray-500 mt-3">
                                    After payment, fill the details and click &quot;Submit Request&quot; below.
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-400 mb-2">
                                    Transaction Ref / UTR
                                </label>
                                <input
                                    type="text"
                                    value={txnRef}
                                    onChange={(e) => setTxnRef(e.target.value)}
                                    placeholder="12 digit UTR Number"
                                    className="w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-white focus:border-[#ff5722] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-400 mb-2">
                                    Proof Link (Screenshot)
                                </label>
                                <input
                                    type="text"
                                    value={proofUrl}
                                    onChange={(e) => setProofUrl(e.target.value)}
                                    placeholder="URL to your payment screenshot"
                                    className="w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-white focus:border-[#ff5722] focus:outline-none"
                                />
                                <p className="text-xs text-gray-500 mt-1">Use hosts like imgbb.com to upload screenshot.</p>
                            </div>

                            {message && (
                                <div className={`p-3 rounded-lg text-sm ${message.type === 'success'
                                    ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                                    : 'bg-red-500/10 text-red-400 border border-red-500/30'
                                    }`}>
                                    {message.text}
                                </div>
                            )}

                            <button
                                onClick={handleDeposit}
                                disabled={isLoading || !amount}
                                className="w-full py-3 bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] text-white font-bold rounded-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                            >
                                {isLoading ? 'Processing...' : 'Submit Deposit Request'}
                            </button>
                        </div>
                    )}

                    {/* Withdraw Tab */}
                    {activeTab === 'withdraw' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-400 mb-2">
                                    Withdrawal Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="100"
                                    min="100"
                                    max={balance}
                                    className="w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-white focus:border-[#ff5722] focus:outline-none"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Available: ₹{balance.toFixed(2)} | Min: ₹100
                                </p>
                            </div>

                            {upiId && (
                                <div className="bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg p-4">
                                    <p className="text-sm text-gray-400 mb-1">Money will be sent to:</p>
                                    <p className="text-lg font-bold text-[#ff5722]">{upiId}</p>
                                </div>
                            )}

                            {!upiId && (
                                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                                    <p className="text-sm text-yellow-400">
                                        ⚠️ Please add your UPI ID in UPI Settings before withdrawing
                                    </p>
                                </div>
                            )}

                            {message && (
                                <div className={`p-3 rounded-lg text-sm ${message.type === 'success'
                                    ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                                    : 'bg-red-500/10 text-red-400 border border-red-500/30'
                                    }`}>
                                    {message.text}
                                </div>
                            )}

                            <button
                                onClick={handleWithdraw}
                                disabled={isLoading || !amount || !upiId}
                                className="w-full py-3 bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] text-white font-bold rounded-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                            >
                                {isLoading ? 'Processing...' : 'Request Withdrawal'}
                            </button>

                            <p className="text-xs text-gray-500 text-center">
                                Withdrawals are processed within 24-48 hours
                            </p>
                        </div>
                    )}

                    {/* UPI Settings Tab */}
                    {activeTab === 'upi' && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-400 mb-2">
                                    Your UPI ID
                                </label>
                                <input
                                    type="text"
                                    value={newUpiId}
                                    onChange={(e) => setNewUpiId(e.target.value)}
                                    placeholder="yourname@paytm"
                                    className="w-full px-4 py-3 bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg text-white focus:border-[#ff5722] focus:outline-none"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    Format: username@bank (e.g., john@paytm, user@phonepe)
                                </p>
                            </div>

                            <div className="bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg p-4">
                                <p className="text-sm font-bold text-white mb-2">Important:</p>
                                <ul className="text-xs text-gray-400 space-y-1 list-disc list-inside">
                                    <li>UPI ID is required for withdrawals</li>
                                    <li>Make sure the UPI ID is active and verified</li>
                                    <li>Double-check before saving - incorrect UPI may delay withdrawals</li>
                                </ul>
                            </div>

                            {message && (
                                <div className={`p-3 rounded-lg text-sm ${message.type === 'success'
                                    ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                                    : 'bg-red-500/10 text-red-400 border border-red-500/30'
                                    }`}>
                                    {message.text}
                                </div>
                            )}

                            <button
                                onClick={handleUpdateUpi}
                                disabled={isLoading || !newUpiId.trim()}
                                className="w-full py-3 bg-gradient-to-r from-[#ff5722] to-[#ff6b3d] text-white font-bold rounded-lg hover:scale-105 transition-transform disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                            >
                                {isLoading ? 'Saving...' : 'Save UPI ID'}
                            </button>
                        </div>
                    )}

                    {/* Transaction History Tab */}
                    {activeTab === 'history' && (
                        <div className="space-y-3">
                            {transactions.length === 0 ? (
                                <div className="text-center py-8 text-gray-500">
                                    <History className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                    <p>No transactions yet</p>
                                </div>
                            ) : (
                                transactions.map((txn) => (
                                    <div
                                        key={txn.id}
                                        className="bg-[#2a2a2a] border border-[#3a3a3a] rounded-lg p-4 hover:border-[#ff5722]/50 transition-colors"
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                {txn.type === 'deposit' ? (
                                                    <Plus className="w-5 h-5 text-green-500" />
                                                ) : (
                                                    <Minus className="w-5 h-5 text-red-500" />
                                                )}
                                                <span className="font-bold text-white capitalize">
                                                    {txn.type}
                                                </span>
                                            </div>
                                            <span className={`text-lg font-bold ${txn.type === 'deposit' ? 'text-green-500' : 'text-red-500'
                                                }`}>
                                                {txn.type === 'deposit' ? '+' : '-'}₹{txn.amount}
                                            </span>
                                        </div>
                                        {txn.notes && (
                                            <p className="text-sm text-gray-300 mb-2 italic">
                                                {txn.notes}
                                            </p>
                                        )}
                                        <div className="flex items-center justify-between text-xs text-gray-400">
                                            <span>{new Date(txn.created_at).toLocaleString()}</span>
                                            <span className={`px-2 py-1 rounded-full font-bold ${txn.status === 'completed'
                                                ? 'bg-green-500/20 text-green-400'
                                                : txn.status === 'pending'
                                                    ? 'bg-yellow-500/20 text-yellow-400'
                                                    : 'bg-red-500/20 text-red-400'
                                                }`}>
                                                {txn.status === 'completed' ? 'Approved' : txn.status === 'failed' ? 'Rejected' : txn.status}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
