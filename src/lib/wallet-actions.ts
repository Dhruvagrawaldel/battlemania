'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export interface WalletData {
    balance: number
    upi_id: string | null
}

export interface Transaction {
    id: string
    type: 'deposit' | 'withdrawal'
    amount: number
    status: 'pending' | 'completed' | 'failed' | 'cancelled'
    upi_id: string | null
    transaction_ref: string | null
    proof_url: string | null
    rejection_reason: string | null
    notes: string | null
    created_at: string
}

export async function getWalletBalance(userId?: string): Promise<{ data: WalletData | null; error: string | null }> {
    const supabase = await createClient()

    let activeUserId = userId
    if (!activeUserId) {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
            return { data: null, error: 'Not authenticated' }
        }
        activeUserId = user.id
    }

    // Get UPI ID from wallet table (graceful — upi_id column may not exist yet) and transactions in parallel
    let savedUpiId: string | null = null
    
    const fetchWalletUpi = async () => {
        try {
            return await supabase
                .from('user_wallets')
                .select('upi_id')
                .eq('user_id', activeUserId)
                .maybeSingle()
        } catch {
            return { data: null }
        }
    }

    const [walletRes, depositsRes, withdrawalsRes] = await Promise.all([
        fetchWalletUpi(),
        supabase
            .from('wallet_transactions')
            .select('amount')
            .eq('user_id', activeUserId)
            .eq('type', 'deposit')
            .eq('status', 'completed'),
        supabase
            .from('wallet_transactions')
            .select('amount')
            .eq('user_id', activeUserId)
            .eq('type', 'withdrawal')
            .in('status', ['pending', 'processing', 'completed', 'approved'])
    ])

    savedUpiId = (walletRes?.data as { upi_id?: string | null } | null)?.upi_id ?? null

    const deposits = depositsRes.data
    const withdrawals = withdrawalsRes.data

    const totalDeposits = deposits?.reduce((sum, t) => sum + Number(t.amount), 0) || 0
    const totalWithdrawals = withdrawals?.reduce((sum, t) => sum + Number(t.amount), 0) || 0
    const calculatedBalance = totalDeposits - totalWithdrawals

    return {
        data: {
            balance: calculatedBalance,
            upi_id: savedUpiId
        },
        error: null
    }
}

export async function getWalletStats(): Promise<{ totalDeposits: number; totalWithdrawals: number; error: string | null }> {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { totalDeposits: 0, totalWithdrawals: 0, error: 'Not authenticated' }

    const { data: deposits } = await supabase
        .from('wallet_transactions')
        .select('amount')
        .eq('user_id', user.id)
        .eq('type', 'deposit')
        .eq('status', 'completed')

    const { data: withdrawals } = await supabase
        .from('wallet_transactions')
        .select('amount')
        .eq('user_id', user.id)
        .eq('type', 'withdrawal')
        .eq('status', 'completed')

    return {
        totalDeposits: deposits?.reduce((sum, t) => sum + Number(t.amount), 0) || 0,
        totalWithdrawals: withdrawals?.reduce((sum, t) => sum + Number(t.amount), 0) || 0,
        error: null
    }
}

export async function updateUpiId(upiId: string): Promise<{ success: boolean; error: string | null }> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { success: false, error: 'Not authenticated' }
    }

    // Validate UPI ID format (basic validation)
    const upiRegex = /^[\w.-]+@[\w.-]+$/
    if (!upiRegex.test(upiId)) {
        return { success: false, error: 'Invalid UPI ID format. Use format: username@bank' }
    }

    const { error } = await supabase
        .from('user_wallets')
        .update({ upi_id: upiId, updated_at: new Date().toISOString() })
        .eq('user_id', user.id)

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/', 'layout')
    revalidatePath('/wallet')
    return { success: true, error: null }
}

export async function createDepositRequest(amount: number, proofUrl?: string, txnRef?: string): Promise<{ success: boolean; error: string | null; transactionId?: string }> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { success: false, error: 'Not authenticated' }
    }

    // Validate amount
    if (amount < 100) {
        return { success: false, error: 'Minimum deposit amount is ₹100' }
    }
    if (amount > 50000) {
        return { success: false, error: 'Maximum deposit amount is ₹50,000' }
    }

    const { data, error } = await supabase
        .from('wallet_transactions')
        .insert({
            user_id: user.id,
            type: 'deposit',
            amount: amount,
            status: 'pending',
            proof_url: proofUrl,
            transaction_ref: txnRef,
            notes: 'Deposit request created by user'
        })
        .select('id')
        .single()

    if (error) {
        return { success: false, error: error.message }
    }

    revalidatePath('/', 'layout')
    revalidatePath('/wallet')
    revalidatePath('/admin/payments')
    return { success: true, error: null, transactionId: data.id }
}

export async function createWithdrawalRequest(amount: number, bankDetails?: string): Promise<{ success: boolean; error: string | null }> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { success: false, error: 'Not authenticated' }
    }

    // Calculate real balance from transactions (source of truth)
    const { data: deposits } = await supabase
        .from('wallet_transactions')
        .select('amount')
        .eq('user_id', user.id)
        .eq('type', 'deposit')
        .eq('status', 'completed')

    const { data: withdrawals } = await supabase
        .from('wallet_transactions')
        .select('amount')
        .eq('user_id', user.id)
        .eq('type', 'withdrawal')
        .in('status', ['pending', 'processing', 'completed', 'approved'])

    const totalDeposits = deposits?.reduce((sum, t) => sum + Number(t.amount), 0) || 0
    const totalWithdrawals = withdrawals?.reduce((sum, t) => sum + Number(t.amount), 0) || 0
    const calculatedBalance = totalDeposits - totalWithdrawals

    // Get UPI ID from wallet (may not exist if column missing — handled gracefully)
    const { data: walletData } = await supabase
        .from('user_wallets')
        .select('upi_id')
        .eq('user_id', user.id)
        .maybeSingle()

    const savedUpiId: string | null = (walletData as { upi_id?: string | null } | null)?.upi_id ?? null
    const effectiveBankDetails = bankDetails || savedUpiId

    if (!effectiveBankDetails) {
        return { success: false, error: 'Please add your UPI ID in wallet settings before withdrawing' }
    }

    // Validate amount
    if (amount < 100) {
        return { success: false, error: 'Minimum withdrawal amount is ₹100' }
    }
    if (amount > calculatedBalance) {
        return { success: false, error: `Insufficient balance. Available: ₹${calculatedBalance}` }
    }

    // Create the wallet_transactions record (this is what the admin panel reads)
    const { error: txError } = await supabase
        .from('wallet_transactions')
        .insert({
            user_id: user.id,
            type: 'withdrawal',
            amount: amount,
            status: 'pending',
            notes: `Withdrawal to UPI: ${effectiveBankDetails}`
        })

    if (txError) {
        return { success: false, error: txError.message }
    }

    revalidatePath('/', 'layout')
    revalidatePath('/wallet')
    revalidatePath('/admin/payments')
    revalidatePath('/admin/wallet')
    return { success: true, error: null }
}

export async function getTransactionHistory(): Promise<{ data: Transaction[]; error: string | null }> {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        return { data: [], error: 'Not authenticated' }
    }

    const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50)

    if (error) {
        console.error('Error fetching transaction history:', error)
        return { data: [], error: error.message }
    }

    return { data: data as Transaction[], error: null }
}

