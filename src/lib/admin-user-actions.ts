'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'
import { requireAdmin } from '@/lib/auth'

export interface UserWithStats {
    id: string
    username: string
    avatar_url: string | null
    role: string
    created_at: string
    wallet_balance: number
    matches_played: number
    matches_won: number
    matches_lost: number
}

export async function getAllUsersWithStats(): Promise<UserWithStats[]> {
    await requireAdmin()
    const supabase = await createClient()

    try {
        // 1. Get all profiles
        const { data: profiles, error: profilesError } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false })

        if (profilesError) throw profilesError
        if (!profiles) return []

        const userIds = profiles.map(p => p.id)

        // 2. Get wallets
        const { data: wallets } = await supabase
            .from('user_wallets')
            .select('user_id, balance')
            .in('user_id', userIds)

        const walletMap = new Map(wallets?.map(w => [w.user_id, Number(w.balance)]) || [])

        // 3. Get team memberships
        const { data: allTeamMembers } = await supabase
            .from('team_members')
            .select('user_id, team_id')
            .in('user_id', userIds)

        const userTeamsMap = new Map<string, string[]>()
        allTeamMembers?.forEach(tm => {
            const teams = userTeamsMap.get(tm.user_id) || []
            teams.push(tm.team_id)
            userTeamsMap.set(tm.user_id, teams)
        })

        // 4. Get all completed matches to calculate stats
        const { data: matches } = await supabase
            .from('matches')
            .select('id, team_a_id, team_b_id, winner_id, status')
            .eq('status', 'completed')

        // 5. Combine and calculate
        const usersWithStats = profiles.map(profile => {
            const userTeams = userTeamsMap.get(profile.id) || []
            let played = 0
            let won = 0
            let lost = 0

            if (userTeams.length > 0 && matches) {
                matches.forEach(match => {
                    const isTeamA = userTeams.includes(match.team_a_id)
                    const isTeamB = userTeams.includes(match.team_b_id)
                    
                    if (isTeamA || isTeamB) {
                        played++
                        if (match.winner_id && userTeams.includes(match.winner_id)) {
                            won++
                        } else if (match.winner_id) {
                            lost++
                        }
                    }
                })
            }

            return {
                id: profile.id,
                username: profile.username || 'Unknown',
                avatar_url: profile.avatar_url,
                role: profile.role,
                created_at: profile.created_at,
                wallet_balance: walletMap.get(profile.id) || 0,
                matches_played: played,
                matches_won: won,
                matches_lost: lost
            }
        })

        return usersWithStats
    } catch (error) {
        console.error('Error in getAllUsersWithStats:', error)
        return []
    }
}

export async function updateUserProfile(userId: string, data: { username?: string; role?: string; wallet_balance?: number }) {
    await requireAdmin()
    const adminSupabase = createAdminClient()
    const supabase = await createClient()

    try {
        // Fallback to regular client if admin client is not available
        // This works because we just added an RLS policy for admins to manage profiles
        const client = adminSupabase || supabase

        // Update profile
        if (data.username || data.role) {
            const { error: profileError } = await client
                .from('profiles')
                .update({
                    ...(data.username && { username: data.username }),
                    ...(data.role && { role: data.role })
                })
                .eq('id', userId)

            if (profileError) throw profileError
        }

        // Update wallet balance if provided
        if (typeof data.wallet_balance === 'number') {
            const { error: walletError } = await client
                .from('user_wallets')
                .upsert({
                    user_id: userId,
                    balance: data.wallet_balance,
                    updated_at: new Date().toISOString()
                }, { onConflict: 'user_id' })

            if (walletError) throw walletError
        }

        revalidatePath('/admin/users')
        return { success: true }
    } catch (error: any) {
        console.error('Error updating user profile:', error)
        return { success: false, error: error.message }
    }
}

export async function deleteUser(userId: string) {
    await requireAdmin()
    const adminSupabase = createAdminClient()

    if (!adminSupabase) {
        return { 
            success: false, 
            error: 'SUPABASE_SERVICE_ROLE_KEY is missing in .env.local. This key is required to delete users from the authentication system.' 
        }
    }

    try {
        const { error } = await adminSupabase.auth.admin.deleteUser(userId)
        
        if (error) throw error

        revalidatePath('/admin/users')
        return { success: true }
    } catch (error: any) {
        console.error('Error deleting user:', error)
        return { success: false, error: error.message }
    }
}
