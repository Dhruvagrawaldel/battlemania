import { type EmailOtpType } from '@supabase/supabase-js'
import { type NextRequest, NextResponse } from 'next/server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const token_hash = searchParams.get('token_hash')
    const type = searchParams.get('type') as EmailOtpType | null
    const next = searchParams.get('next') ?? '/'
    const code = searchParams.get('code')

    const supabase = await createClient()

    // Handle OAuth Login (Google uses code exchange)
    if (code) {
        const { data, error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error && data.session) {
            const user = data.session.user

            // Ensure profile exists after Google Login
            const adminSupabase = createAdminClient()
            if (adminSupabase && user) {
                const { data: existingProfile } = await adminSupabase
                    .from('profiles')
                    .select('id')
                    .eq('id', user.id)
                    .single()

                if (!existingProfile) {
                    await adminSupabase.from('profiles').insert({
                        id: user.id,
                        email: user.email,
                        username: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
                        role: 'player'
                    })
                }
                
                // Ensure wallet exists
                const { data: existingWallet } = await adminSupabase
                    .from('user_wallets')
                    .select('user_id')
                    .eq('user_id', user.id)
                    .single()
                    
                if (!existingWallet) {
                    await adminSupabase.from('user_wallets').insert({
                        user_id: user.id,
                        balance: 0
                    })
                }
            }

            return NextResponse.redirect(new URL(next, request.url))
        }
    }

    // Handle Email Magic Link / OTP
    if (token_hash && type) {
        const { error } = await supabase.auth.verifyOtp({
            type,
            token_hash,
        })
        if (!error) {
            return NextResponse.redirect(new URL(next, request.url))
        }
    }

    // Return to login page on auth error
    return NextResponse.redirect(new URL('/login?error=auth', request.url))
}
