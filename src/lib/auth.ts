import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Profile } from '@/lib/types'
import { unstable_noStore as noStore } from 'next/cache'

export async function getCurrentUser() {
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()
    return user
}

export async function getCurrentProfile(): Promise<Profile | null> {
    noStore() // Disable caching for this check
    const supabase = await createClient()
    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) return null

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    return profile
}

export async function requireAuth() {
    const user = await getCurrentUser()
    if (!user) {
        redirect('/login')
    }
    return user
}



export async function requireCaptain() {
    const profile = await getCurrentProfile()
    if (!profile) {
        redirect('/login')
    }

    if (profile.role !== 'captain' && profile.role !== 'admin') {
        throw new Error('Unauthorized: Captain access required')
    }

    return profile
}

export async function requireAdmin() {
    const profile = await getCurrentProfile()
    if (!profile) {
        redirect('/login')
    }

    if (profile.role !== 'admin') {
        redirect('/') // Or some unauthorized page
    }

    return profile
}
