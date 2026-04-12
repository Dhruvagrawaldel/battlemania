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
    created_at: string
    rank: number
}

export async function getTopPlayers(limit: number = 10, sortBy: 'balance' | 'transactions' | 'wins' = 'balance') {
    const supabase = await createClient()

    try {
        // Get all users with their wallet and transaction data
        // Get all users (fetch separately to avoid join issues)
        const { data: players, error: profilesError } = await supabase
            .from('profiles')
            .select('id, username, avatar_url, created_at')
            .neq('role', 'admin')
            .order('created_at', { ascending: false })

        if (profilesError) {
            console.error('Error fetching players (profiles):', JSON.stringify(profilesError, null, 2))
            return []
        }

        // Get wallets for these users
        const userIds = players?.map(p => p.id) || []
        const { data: wallets, error: walletsError } = await supabase
            .from('user_wallets')
            .select('user_id, balance')
            .in('user_id', userIds)

        if (walletsError) {
            console.error('Error fetching wallets:', JSON.stringify(walletsError, null, 2))
        }

        // Create a map for quick wallet access
        const walletMap = new Map(wallets?.map(w => [w.user_id, w.balance]) || [])

        // Get transaction stats for each player
        const playersWithStats = await Promise.all(
            (players || []).map(async (player: any) => {
                const balance = Number(walletMap.get(player.id) || 0)
                // Get transaction stats
                const { data: transactions } = await supabase
                    .from('wallet_transactions')
                    .select('type, amount, status')
                    .eq('user_id', player.id)

                const deposits = transactions?.filter(t => t.type === 'deposit' && t.status === 'completed') || []
                const withdrawals = transactions?.filter(t => t.type === 'withdrawal' && t.status === 'completed') || []

                // Get match stats (if matches exist)
                const { data: teamMembers } = await supabase
                    .from('team_members')
                    .select('team_id')
                    .eq('user_id', player.id)

                let matchesPlayed = 0
                let matchesWon = 0

                if (teamMembers && teamMembers.length > 0) {
                    const teamIds = teamMembers.map(tm => tm.team_id).filter(Boolean)

                    if (teamIds.length > 0) {
                        // Get matches where player's team participated
                        const { data: matches } = await supabase
                            .from('matches')
                            .select('id, team_a_id, team_b_id, winner_id, status')
                            .or(`team_a_id.in.(${teamIds.join(',')}),team_b_id.in.(${teamIds.join(',')})`)
                            .eq('status', 'completed')

                        matchesPlayed = matches?.length || 0
                        matchesWon = matches?.filter(m => teamIds.includes(m.winner_id))?.length || 0
                    }
                }

                const totalDeposits = deposits.reduce((sum, t) => sum + Number(t.amount), 0)
                const totalWithdrawals = withdrawals.reduce((sum, t) => sum + Number(t.amount), 0)

                return {
                    id: player.id,
                    username: player.username || 'Unknown',
                    avatar_url: player.avatar_url,
                    wallet_balance: balance,
                    total_deposits: totalDeposits,
                    total_withdrawals: totalWithdrawals,
                    total_transactions: transactions?.length || 0,
                    matches_played: matchesPlayed,
                    matches_won: matchesWon,
                    win_rate: matchesPlayed > 0 ? (matchesWon / matchesPlayed) * 100 : 0,
                    created_at: player.created_at,
                    rank: 0 // Will be set after sorting
                }
            })
        )

        // Sort based on criteria
        let sortedPlayers = [...playersWithStats]

        switch (sortBy) {
            case 'balance':
                sortedPlayers.sort((a, b) => b.wallet_balance - a.wallet_balance)
                break
            case 'transactions':
                sortedPlayers.sort((a, b) => b.total_transactions - a.total_transactions)
                break
            case 'wins':
                sortedPlayers.sort((a, b) => {
                    if (b.matches_won !== a.matches_won) {
                        return b.matches_won - a.matches_won
                    }
                    return b.win_rate - a.win_rate
                })
                break
        }

        // Assign ranks
        sortedPlayers = sortedPlayers.map((player, index) => ({
            ...player,
            rank: index + 1
        }))

        return sortedPlayers.slice(0, limit)
    } catch (error) {
        console.error('Error in getTopPlayers:', error)
        return []
    }
}

export async function getPlayerStats() {
    const supabase = await createClient()

    try {
        // Total players
        const { count: totalPlayers } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .neq('role', 'admin')

        // Active players (with transactions in last 7 days)
        const sevenDaysAgo = new Date()
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

        const { data: activeTransactions } = await supabase
            .from('wallet_transactions')
            .select('user_id')
            .gte('created_at', sevenDaysAgo.toISOString())

        const activePlayers = new Set(activeTransactions?.map(t => t.user_id) || []).size

        // Total wallet value
        const { data: wallets } = await supabase
            .from('user_wallets')
            .select('balance')

        const totalWalletValue = wallets?.reduce((sum, w) => sum + Number(w.balance), 0) || 0

        // Players with balance > 0
        const playersWithBalance = wallets?.filter(w => Number(w.balance) > 0).length || 0

        return {
            totalPlayers: totalPlayers || 0,
            activePlayers,
            totalWalletValue,
            playersWithBalance
        }
    } catch (error) {
        console.error('Error in getPlayerStats:', error)
        return {
            totalPlayers: 0,
            activePlayers: 0,
            totalWalletValue: 0,
            playersWithBalance: 0
        }
    }
}
