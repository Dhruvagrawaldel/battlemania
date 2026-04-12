'use server'

import { createClient } from '@/lib/supabase/server'

export interface TopPlayer {
    id: string
    username: string
    full_name: string | null
    avatar_url: string | null
    wallet_balance: number
    total_deposits: number
    total_withdrawals: number
    total_transactions: number
    matches_played: number
    matches_won: number
    win_rate: number
    role: string
    created_at: string
    rank: number
}

export async function getTopPlayers(
    limit: number = 10,
    sortBy: 'balance' | 'transactions' | 'wins' = 'balance'
): Promise<TopPlayer[]> {
    const supabase = await createClient()

    try {
        // 1. Fetch all non-admin profiles
        const { data: profiles, error: profilesError } = await supabase
            .from('profiles')
            .select('id, username, avatar_url, created_at, role')
            .neq('role', 'admin')
            .order('created_at', { ascending: false })

        if (profilesError) {
            console.error('Error fetching players:', profilesError.message)
            return []
        }

        if (!profiles || profiles.length === 0) {
            return []
        }

        const userIds = profiles.map((p) => p.id)

        // 2. Batch fetch ALL transactions in one query (no per-player queries)
        const { data: allTransactions } = await supabase
            .from('wallet_transactions')
            .select('user_id, type, amount, status')
            .in('user_id', userIds)

        // 3. Aggregate per user
        const depositMap: Record<string, number> = {}
        const withdrawalMap: Record<string, number> = {}
        const txnCountMap: Record<string, number> = {}

        for (const t of allTransactions || []) {
            txnCountMap[t.user_id] = (txnCountMap[t.user_id] || 0) + 1
            if (t.type === 'deposit' && t.status === 'completed') {
                depositMap[t.user_id] = (depositMap[t.user_id] || 0) + Number(t.amount)
            }
            if (
                t.type === 'withdrawal' &&
                ['pending', 'processing', 'completed', 'approved'].includes(t.status)
            ) {
                withdrawalMap[t.user_id] = (withdrawalMap[t.user_id] || 0) + Number(t.amount)
            }
        }

        // 4. Build player objects
        const players: TopPlayer[] = profiles.map((p) => {
            const totalDeposits = depositMap[p.id] || 0
            const totalWithdrawals = withdrawalMap[p.id] || 0
            return {
                id: p.id,
                username: p.username || 'Unknown',
                full_name: null,
                avatar_url: p.avatar_url || null,
                wallet_balance: totalDeposits - totalWithdrawals,
                total_deposits: totalDeposits,
                total_withdrawals: totalWithdrawals,
                total_transactions: txnCountMap[p.id] || 0,
                matches_played: 0,
                matches_won: 0,
                win_rate: 0,
                role: p.role,
                created_at: p.created_at,
                rank: 0,
            }
        })

        // 5. Sort
        const sorted = [...players].sort((a, b) => {
            switch (sortBy) {
                case 'transactions': return b.total_transactions - a.total_transactions
                case 'wins': return b.matches_won !== a.matches_won
                    ? b.matches_won - a.matches_won
                    : b.win_rate - a.win_rate
                case 'balance':
                default: return b.wallet_balance - a.wallet_balance
            }
        })

        // 6. Assign ranks & limit
        return sorted
            .slice(0, limit)
            .map((p, i) => ({ ...p, rank: i + 1 }))
    } catch (error) {
        console.error('Error in getTopPlayers:', error)
        return []
    }
}

export async function getPlayerStats() {
    const supabase = await createClient()

    try {
        // Total non-admin players
        const { count: totalPlayers } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .neq('role', 'admin')

        // Active players (any transaction in last 7 days)
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
        const { data: recentTxns } = await supabase
            .from('wallet_transactions')
            .select('user_id')
            .gte('created_at', sevenDaysAgo.toISOString())

        const activePlayers = new Set(recentTxns?.map((t) => t.user_id) || []).size

        // Total wallet value from transactions (source of truth)
        const { data: allTxns } = await supabase
            .from('wallet_transactions')
            .select('user_id, type, amount, status')

        let totalDeposited = 0
        let totalWithdrawn = 0
        const usersWithDeposit = new Set<string>()

        for (const t of allTxns || []) {
            if (t.type === 'deposit' && t.status === 'completed') {
                totalDeposited += Number(t.amount)
                usersWithDeposit.add(t.user_id)
            }
            if (
                t.type === 'withdrawal' &&
                ['pending', 'processing', 'completed', 'approved'].includes(t.status)
            ) {
                totalWithdrawn += Number(t.amount)
            }
        }

        return {
            totalPlayers: totalPlayers || 0,
            activePlayers,
            totalWalletValue: totalDeposited - totalWithdrawn,
            playersWithBalance: usersWithDeposit.size,
        }
    } catch (error) {
        console.error('Error in getPlayerStats:', error)
        return {
            totalPlayers: 0,
            activePlayers: 0,
            totalWalletValue: 0,
            playersWithBalance: 0,
        }
    }
}
