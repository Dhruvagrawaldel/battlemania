'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { login, signup } from '@/app/auth/actions'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { AuthResponse } from '@/app/auth/types'

export default function LoginPage() {
    const [isLogin, setIsLogin] = useState(true)
    const [message, setMessage] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()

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
                // For signup, show success message briefly then redirect
                setTimeout(() => {
                    router.push('/')
                    router.refresh()
                }, 2000)
            } else {
                // Login succeeded and redirected, refresh the page
                router.refresh()
                router.push('/')
            }
        } catch (error) {
            // If redirect happened, this catch won't execute
            // But if there's an error, handle it
            setIsLoading(false)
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

                <form action={handleSubmit} className="space-y-6">
                    {!isLogin && (
                        <div className="space-y-2">
                            <Label htmlFor="username">Username</Label>
                            <Input
                                id="username"
                                name="username"
                                type="text"
                                placeholder="ProGamer123"
                                required={!isLogin}
                                className="bg-background/50"
                            />
                        </div>
                    )}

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
                            minLength={6}
                        />
                    </div>

                    {message && (
                        <div className={`p-3 rounded text-sm ${message.includes('Check') ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                            {message}
                        </div>
                    )}

                    <Button type="submit" className="w-full font-semibold" disabled={isLoading}>
                        {isLoading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Sign Up')}
                    </Button>
                </form>

                <div className="text-center">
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
