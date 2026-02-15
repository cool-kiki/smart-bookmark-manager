'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()
    const supabase = createClient()

    const handleGoogleLogin = async () => {
        try {
            setIsLoading(true)
            setError(null)

            const { error } = await supabase.auth.signInWithOAuth({
                provider: 'google',
                options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                },
            })

            if (error) {
                setError(error.message)
            }
        } catch (err) {
            setError('An unexpected error occurred')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 px-4">
            <div className="max-w-md w-full">
                <div className="bg-white rounded-2xl shadow-2xl p-8 space-y-6">
                    {/* Bookmark Icon */}
                    <div className="flex justify-center">
                        <div className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center">
                            <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
                            </svg>
                        </div>
                    </div>

                    {/* Header */}
                    <div className="text-center space-y-2">
                        <h1 className="text-2xl font-bold text-gray-900">
                            Smart Bookmark Manager
                        </h1>
                        <p className="text-sm text-gray-600">
                            Save and organize your favorite links in one clean workspace.
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                            {error}
                        </div>
                    )}

                    {/* Login Button */}
                    <button
                        onClick={handleGoogleLogin}
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path
                                fill="currentColor"
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                            />
                            <path
                                fill="currentColor"
                                opacity="0.9"
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                            />
                            <path
                                fill="currentColor"
                                opacity="0.8"
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                            />
                            <path
                                fill="currentColor"
                                opacity="0.85"
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                            />
                        </svg>
                        {isLoading ? 'Signing in...' : 'Continue with Google'}
                    </button>

                    {/* Privacy Disclaimer */}
                    <p className="text-center text-xs text-gray-500 leading-relaxed">
                        By continuing, you agree to our Terms of Service and Privacy Policy. We never post to Google without your permission.
                    </p>

                    {/* Trust Badges */}
                    <div className="pt-4 border-t border-gray-200">
                        <p className="text-center text-xs font-medium text-gray-400 tracking-wide mb-3">
                            TRUSTED BY 10,000+ CURATORS
                        </p>
                        <div className="flex items-center justify-center gap-6 opacity-40">
                            {/* Placeholder logos - using simple shapes */}
                            <div className="w-16 h-8 bg-gray-300 rounded"></div>
                            <div className="w-16 h-8 bg-gray-300 rounded"></div>
                            <div className="w-16 h-8 bg-gray-300 rounded"></div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-8 text-center space-y-2">
                    <p className="text-xs text-gray-500">
                        © 2026 Smart Bookmark Manager. All rights reserved.
                    </p>
                    <div className="flex items-center justify-center gap-4 text-xs text-gray-600">
                        <a href="#" className="hover:text-blue-600 transition">Privacy Policy</a>
                        <span>•</span>
                        <a href="#" className="hover:text-blue-600 transition">Terms of Service</a>
                        <span>•</span>
                        <a href="#" className="hover:text-blue-600 transition">Contact</a>
                    </div>
                </div>
            </div>
        </div>
    )
}
