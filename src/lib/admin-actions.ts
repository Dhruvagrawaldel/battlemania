'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'

export async function getPaymentStats() {
    const supabase = await createClient()

    // 1. Get pending transactions
    const { data: pendingOps } = await supabase
        .from('wallet_transactions')
        .select('amount, type')
        .eq('status', 'pending')

    // 2. Get today's completed transactions
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const { data: todayApproved } = await supabase
        .from('wallet_transactions')
        .select('amount')
        .eq('status', 'completed')
        .gte('created_at', today.toISOString())

    // 3. Get all-time completed transactions
    const { data: allTimeApproved } = await supabase
        .from('wallet_transactions')
        .select('amount')
        .eq('status', 'completed')

    const pendingDeposits = pendingOps?.filter(t => t.type === 'deposit') || []
    const pendingWithdrawals = pendingOps?.filter(t => t.type === 'withdrawal') || []

    return {
        pendingDepositsCount: pendingDeposits.length,
        pendingDepositsAmount: pendingDeposits.reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0),
        pendingWithdrawalsCount: pendingWithdrawals.length,
        pendingWithdrawalsAmount: pendingWithdrawals.reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0),
        
        todayApprovedCount: todayApproved?.length || 0,
        todayRevenue: todayApproved?.reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0) || 0,
        
        totalApprovedCount: allTimeApproved?.length || 0,
        totalRevenue: allTimeApproved?.reduce((sum: number, t: any) => sum + Number(t.amount || 0), 0) || 0,
    }
}

export async function getTransactions() {
    const supabase = await createClient()

    // Get all transactions
    const { data: transactions, error: txnError } = await supabase
        .from('wallet_transactions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200)

    if (txnError) {
        console.error('Error fetching transactions:', txnError)
        return []
    }

    // Get all profiles for these transactions
    const userIds = [...new Set(transactions?.map((t: any) => t.user_id).filter(Boolean) || [])]

    let profiles: any = {}
    if (userIds.length > 0) {
        const { data: profileData } = await supabase
            .from('profiles')
            .select('id, username, avatar_url')
            .in('id', userIds)

        if (profileData) {
            profileData.forEach((p: any) => {
                profiles[p.id] = p
            })
        }
    }

    return (transactions || []).map((txn: any) => ({
        ...txn,
        user_name: profiles[txn.user_id]?.username || 'Unknown',
        user_avatar: profiles[txn.user_id]?.avatar_url
    }))
}

export async function getPendingTransactions() {
    const supabase = await createClient()

    // Get pending transactions
    const { data: transactions, error: txnError } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false })

    if (txnError) {
        console.error('Error fetching pending transactions:', txnError)
        return []
    }

    // Get profiles for these transactions
    const userIds = [...new Set(transactions?.map((t: any) => t.user_id).filter(Boolean) || [])]

    let profiles: any = {}
    if (userIds.length > 0) {
        const { data: profileData } = await supabase
            .from('profiles')
            .select('id, username, avatar_url')
            .in('id', userIds)

        if (profileData) {
            profileData.forEach((p: any) => {
                profiles[p.id] = p
            })
        }
    }

    return (transactions || []).map((txn: any) => ({
        ...txn,
        user_name: profiles[txn.user_id]?.username || 'Unknown',
        user_avatar: profiles[txn.user_id]?.avatar_url
    }))
}

async function sendUserNotification(userId: string, message: string, type: string = 'info') {
    const supabase = await createClient()
    await supabase.from('user_notifications').insert({
        user_id: userId,
        message,
        type
    })
}

export async function approveDeposit(transactionId: string, adminNotes?: string) {
    const adminProfile = await requireAdmin()
    const supabase = await createClient()
    const adminUser = { id: adminProfile.id }

    // Use admin client (service role) to bypass RLS for wallet updates
    const adminSupabase = createAdminClient()
    
    if (!adminSupabase) {
        return { success: false, error: 'Internal Server Error: Admin client misconfigured' }
    }

    // First, get the transaction details
    const { data: txn, error: txnError } = await adminSupabase
        .from('wallet_transactions')
        .select('*')
        .eq('id', transactionId)
        .single()

    if (txnError || !txn) {
        console.error('Transaction fetch error:', txnError)
        return { success: false, error: 'Transaction not found' }
    }

    if (txn.status !== 'pending') {
        return { success: false, error: 'Transaction is already processed' }
    }

    // Update transaction status to completed
    const { error: updateError } = await adminSupabase
        .from('wallet_transactions')
        .update({
            status: 'completed',
            notes: adminNotes || 'Approved by admin',
            processed_by: adminUser.id,
            updated_at: new Date().toISOString()
        })
        .eq('id', transactionId)

    if (updateError) {
        console.error('Error updating transaction:', updateError)
        return { success: false, error: updateError.message }
    }

    // Directly update the user's wallet balance using admin client (bypasses RLS)
    const { data: wallet, error: walletFetchError } = await adminSupabase
        .from('user_wallets')
        .select('balance')
        .eq('user_id', txn.user_id)
        .maybeSingle()

    if (walletFetchError) {
        console.error('Wallet fetch error:', walletFetchError)
    }

    if (wallet) {
        // Update existing wallet - add deposit amount to current balance
        const newBalance = Number(wallet.balance) + Number(txn.amount)
        const { error: walletUpdateError } = await adminSupabase
            .from('user_wallets')
            .update({
                balance: newBalance,
                updated_at: new Date().toISOString()
            })
            .eq('user_id', txn.user_id)

        if (walletUpdateError) {
            console.error('Wallet update error:', walletUpdateError)
            return { success: false, error: 'Failed to update wallet balance: ' + walletUpdateError.message }
        }
        console.log(`Wallet updated for user ${txn.user_id}: ${wallet.balance} -> ${newBalance}`)
    } else {
        // Create new wallet with the deposit amount
        const { error: walletInsertError } = await adminSupabase
            .from('user_wallets')
            .insert({
                user_id: txn.user_id,
                balance: Number(txn.amount),
                updated_at: new Date().toISOString()
            })

        if (walletInsertError) {
            console.error('Wallet insert error:', walletInsertError)
            return { success: false, error: 'Failed to create wallet: ' + walletInsertError.message }
        }
        console.log(`New wallet created for user ${txn.user_id} with balance ${txn.amount}`)
    }

    // Notify User
    try {
        await adminSupabase.from('user_notifications').insert({
            user_id: txn.user_id,
            message: `Your deposit of ₹${txn.amount} has been approved!`,
            type: 'success'
        })
    } catch (notifErr) {
        console.error('Notification failed:', notifErr)
    }

    revalidatePath('/admin/payments')
    revalidatePath('/wallet')
    return { success: true }
}

export async function rejectTransaction(transactionId: string, reason: string) {
    const adminProfile = await requireAdmin()
    const supabase = await createClient()
    const adminUser = { id: adminProfile.id }

    // Use atomic RPC for safety (handles withdrawal refunds automatically)
    const { data: result, error: rpcError } = await supabase.rpc('process_transaction_rejection', {
        p_transaction_id: transactionId,
        p_admin_id: adminUser.id,
        p_reason: reason
    })

    if (rpcError) {
        console.error('RPC Error:', rpcError)
        return { success: false, error: 'Database error: ' + rpcError.message }
    }

    if (!result?.success) {
        return { success: false, error: result?.error || 'Failed to reject transaction' }
    }

    // Notify User
    try {
        await sendUserNotification(result.user_id, `Your ${result.type} of ₹${result.amount} was rejected. Reason: ${reason}`, 'error')
    } catch (e) {
        console.error('Failed to send notification:', e)
    }

    revalidatePath('/admin/payments')
    revalidatePath('/wallet')
    return { success: true }
}

export async function processWithdrawal(transactionId: string, adminNotes?: string) {
    const adminProfile = await requireAdmin()
    const supabase = await createClient()
    const adminUser = { id: adminProfile.id }

    // Withdrawal processing is similar to deposit approval in terms of status update
    // but the balance was already deducted during the request.
    // So we can reuse the same RPC logic or create a specific one.
    // For now, let's just make it robust.
    const { error: updateError } = await supabase
        .from('wallet_transactions')
        .update({
            status: 'completed',
            notes: adminNotes || 'Withdrawal processed',
            processed_by: adminUser.id,
            updated_at: new Date().toISOString()
        })
        .eq('id', transactionId)
        .eq('status', 'pending')

    if (updateError) {
        console.error('Error processing withdrawal:', updateError)
        return { success: false, error: 'Status update failed: ' + updateError.message }
    }

    // Update withdrawal_requests table
    // We need user_id and amount from the txn
    const { data: txn } = await supabase.from('wallet_transactions').select('*').eq('id', transactionId).single()
    if (txn) {
        await supabase.from('withdrawal_requests').update({ status: 'completed' }).eq('user_id', txn.user_id).eq('amount', txn.amount).eq('status', 'pending')
        await sendUserNotification(txn.user_id, `Your withdrawal of ₹${txn.amount} has been successfully processed!`, 'success')
            .catch(() => { })
    }

    revalidatePath('/admin/payments')
    revalidatePath('/wallet')
    return { success: true }
}
