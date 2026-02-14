'use client'

import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import type { Bookmark } from '@/types/database'
import type { User } from '@supabase/supabase-js'
import BookmarkForm from '@/components/BookmarkForm'
import BookmarkList from '@/components/BookmarkList'

interface DashboardClientProps {
    user: User
    initialBookmarks: Bookmark[]
}

export default function DashboardClient({ user, initialBookmarks }: DashboardClientProps) {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks)
    const [isLoggingOut, setIsLoggingOut] = useState(false)
    const router = useRouter()
    const supabase = createClient()

    useEffect(() => {
        // Subscribe to realtime changes
        const channel = supabase
            .channel('bookmarks-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'bookmarks',
                    filter: `user_id=eq.${user.id}`,
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setBookmarks((prev) => [payload.new as Bookmark, ...prev])
                    } else if (payload.eventType === 'DELETE') {
                        setBookmarks((prev) => prev.filter((b) => b.id !== payload.old.id))
                    } else if (payload.eventType === 'UPDATE') {
                        setBookmarks((prev) =>
                            prev.map((b) => (b.id === payload.new.id ? (payload.new as Bookmark) : b))
                        )
                    }
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [supabase, user.id])

    const handleLogout = async () => {
        try {
            setIsLoggingOut(true)
            await supabase.auth.signOut()
            router.push('/login')
            router.refresh()
        } catch (error) {
            console.error('Error logging out:', error)
            setIsLoggingOut(false)
        }
    }

    const handleBookmarkAdded = (bookmark: Bookmark) => {
        // Realtime will handle adding it to the list
        // This is just for optimistic UI if needed
    }

    const handleBookmarkDeleted = (id: string) => {
        // Realtime will handle removing it from the list
        // This is just for optimistic UI if needed
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-100">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900">Smart Bookmark Manager</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">{user.email}</span>
                        <button
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                        >
                            {isLoggingOut ? 'Logging out...' : 'Logout'}
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
                {/* Add Bookmark Form */}
                <BookmarkForm onBookmarkAdded={handleBookmarkAdded} />

                {/* Bookmarks List */}
                <BookmarkList bookmarks={bookmarks} onBookmarkDeleted={handleBookmarkDeleted} />
            </main>
        </div>
    )
}
