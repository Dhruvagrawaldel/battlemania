'use client'

import { useState } from 'react'
import { login, signup } from '@/app/auth/actions'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { AuthResponse } from '@/app/auth/types'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
    const [isLogin, setIsLogin] = useState(true)
    const [message, setMessage] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isGoogleLoading, setIsGoogleLoading] = useState(false)


    const handleSubmit = async (formData: FormData) => {
        setMessage(null)
        setIsLoading(true)

        try {
            const action = isLogin ? login : signup
            const result = await action(formData) as AuthResponse | undefined

            if (result?.error) {
                setMessage(result.error)
                setIsLoading(false)
            } else if (result?.success) {
                setMessage(result.message)
                setIsLoading(false)
                
                if (!isLogin) {
                    // For signup, show success message briefly then redirect
                    setTimeout(() => {
                        window.location.href = '/'
                    }, 2000)
                } else {
                    // For login, redirect immediately
                    window.location.href = '/'
                }
            } else {
                setIsLoading(false)
            }
        } catch (error) {
            setIsLoading(false)
        }
    }

    const handleGoogleLogin = async () => {
        setIsGoogleLoading(true)
        setMessage(null)
        
        try {
            const supabase = createClient()
            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                },
            })
            
            if (error) {
                setMessage(error.message)
                setIsGoogleLoading(false)
            }
            // If successful, Supabase handles redirection automatically
        } catch (error) {
            console.error('Google login error:', error)
            setMessage('An unexpected error occurred during Google sign in.')
            setIsGoogleLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-4">
            <div className="w-full max-w-md space-y-8 rounded-xl border border-border bg-card p-8 shadow-lg">
                <div className="text-center">
                    <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Battle Mania</h1>
                    <p className="text-sm text-gray-400">
                        {isLogin ? 'Sign in to your account' : 'Create a new account'}
                    </p>
                </div>

                {isLogin ? (
                    <>
                        <form action={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="player@example.com"
                                    required
                                    className="bg-background/50"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Password</Label>
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    className="bg-background/50"
                                />
                            </div>

                            {message && (
                                <div className="p-3 rounded text-sm bg-red-500/10 text-red-400">
                                    {message}
                                </div>
                            )}

                            <Button type="submit" className="w-full font-semibold" disabled={isLoading || isGoogleLoading}>
                                {isLoading ? 'Please wait...' : 'Sign In'}
                            </Button>
                        </form>

                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-border/50"></div>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-card px-2 text-muted-foreground font-semibold">Or continue with</span>
                            </div>
                        </div>

                        <Button 
                            type="button" 
                            variant="outline" 
                            className="w-full flex items-center justify-center gap-2 font-semibold bg-[#111] hover:bg-[#222] border-border hover:border-[#444] transition-all text-white h-11"
                            onClick={handleGoogleLogin}
                            disabled={isLoading || isGoogleLoading}
                        >
                            {isGoogleLoading ? (
                                <div className="h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                            ) : (
                                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                                    <path
                                        d="M12.0003 11.9996V14.6853H17.4388C17.2023 16.3262 16.1479 17.5583 14.6738 18.0666V19.8242H17.8863C19.7828 18.0772 20.8931 15.3533 20.8931 11.9996C20.8931 11.2335 20.8258 10.6074 20.691 10.0005H12.0003V11.9996Z"
                                        fill="#4285F4"
                                    />
                                    <path
                                        d="M12.0004 20.8929C14.5015 20.8929 16.6028 20.0632 18.0934 18.632L14.8809 16.8744C14.0736 17.4161 13.0648 17.7288 12.0004 17.7288C9.94056 17.7288 8.19472 16.338 7.56865 14.4766H4.25146V16.3274C5.67975 19.1678 8.61868 20.8929 12.0004 20.8929Z"
                                        fill="#34A853"
                                    />
                                    <path
                                        d="M7.45892 14.3644C7.2942 13.8821 7.19894 13.3646 7.19894 12.8339C7.19894 12.3031 7.2942 11.7857 7.45892 11.3033V9.45264H4.14173C3.541 10.6433 3.19391 11.9926 3.19391 13.3838C3.19391 14.7751 3.541 16.1245 4.14173 17.3151L7.45892 14.3644Z"
                                        fill="#FBBC05"
                                    />
                                    <path
                                        d="M11.9999 7.93888C13.3616 7.93888 14.5779 8.40698 15.5398 9.25597L17.9942 6.80155C16.4253 5.33777 14.3216 4.66699 11.9999 4.66699C8.61809 4.66699 5.67917 6.43615 4.25098 9.32049L7.56817 11.1713C8.19424 9.30991 9.94008 7.93888 11.9999 7.93888Z"
                                        fill="#EA4335"
                                    />
                                </svg>
                            )}
                            Google
                        </Button>
                    </>
                ) : (
                    <div className="space-y-6">
                        <div className="p-4 rounded-xl border border-border/50 bg-[#111] text-center text-sm text-gray-300">
                            <p className="font-semibold text-white mb-1.5">Google Account Required</p>
                            To ensure fair play and verify player identity, registration is only allowed using a verified Google Account.
                        </div>
                        
                        {message && (
                            <div className="p-3 rounded text-sm bg-red-500/10 text-red-400">
                                {message}
                            </div>
                        )}

                        <Button 
                            type="button" 
                            className="w-full flex items-center justify-center gap-3 font-semibold bg-[#ff6b00] hover:bg-[#ff8c00] text-white shadow-lg hover:shadow-[0_0_20px_rgba(255,107,0,0.3)] transition-all h-11"
                            onClick={handleGoogleLogin}
                            disabled={isGoogleLoading}
                        >
                            {isGoogleLoading ? (
                                <div className="h-4 w-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
                            ) : (
                                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                                    <path
                                        d="M12.0003 11.9996V14.6853H17.4388C17.2023 16.3262 16.1479 17.5583 14.6738 18.0666V19.8242H17.8863C19.7828 18.0772 20.8931 15.3533 20.8931 11.9996C20.8931 11.2335 20.8258 10.6074 20.691 10.0005H12.0003V11.9996Z"
                                        fill="currentColor"
                                    />
                                    <path
                                        d="M12.0004 20.8929C14.5015 20.8929 16.6028 20.0632 18.0934 18.632L14.8809 16.8744C14.0736 17.4161 13.0648 17.7288 12.0004 17.7288C9.94056 17.7288 8.19472 16.338 7.56865 14.4766H4.25146V16.3274C5.67975 19.1678 8.61868 20.8929 12.0004 20.8929Z"
                                        fill="currentColor"
                                    />
                                    <path
                                        d="M7.45892 14.3644C7.2942 13.8821 7.19894 13.3646 7.19894 12.8339C7.19894 12.3031 7.2942 11.7857 7.45892 11.3033V9.45264H4.14173C3.541 10.6433 3.19391 11.9926 3.19391 13.3838C3.19391 14.7751 3.541 16.1245 4.14173 17.3151L7.45892 14.3644Z"
                                        fill="currentColor"
                                    />
                                    <path
                                        d="M11.9999 7.93888C13.3616 7.93888 14.5779 8.40698 15.5398 9.25597L17.9942 6.80155C16.4253 5.33777 14.3216 4.66699 11.9999 4.66699C8.61809 4.66699 5.67917 6.43615 4.25098 9.32049L7.56817 11.1713C8.19424 9.30991 9.94008 7.93888 11.9999 7.93888Z"
                                        fill="currentColor"
                                    />
                                </svg>
                            )}
                            Sign Up with Google
                        </Button>
                    </div>
                )}

                <div className="text-center mt-6">
                    <button
                        type="button"
                        onClick={() => {
                            setIsLogin(!isLogin)
                            setMessage(null)
                        }}
                        className="text-sm text-primary hover:underline transition-all"
                    >
                        {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
                    </button>
                </div>
            </div>
        </div>
    )
}
