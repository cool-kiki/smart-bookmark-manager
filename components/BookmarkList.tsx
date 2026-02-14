'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import type { Bookmark } from '@/types/database'

interface BookmarkListProps {
    bookmarks: Bookmark[]
    onBookmarkDeleted: (id: string) => void
}

export default function BookmarkList({ bookmarks, onBookmarkDeleted }: BookmarkListProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const supabase = createClient()

    const handleDelete = async (id: string) => {
        try {
            setDeletingId(id)
            setError(null)

            const { error: deleteError } = await supabase
                .from('bookmarks')
                .delete()
                .eq('id', id)

            if (deleteError) {
                throw deleteError
            }

            onBookmarkDeleted(id)
        } catch (err: any) {
            setError(err.message || 'Failed to delete bookmark')
        } finally {
            setDeletingId(null)
        }
    }

    if (bookmarks.length === 0) {
        return (
            <div className="bg-white rounded-xl shadow-md p-12 text-center">
                <div className="text-gray-400 mb-4">
                    <svg
                        className="w-16 h-16 mx-auto"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                        />
                    </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No bookmarks yet</h3>
                <p className="text-gray-500">Add your first bookmark to get started!</p>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Your Bookmarks ({bookmarks.length})</h2>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                    {error}
                </div>
            )}

            <div className="space-y-3">
                {bookmarks.map((bookmark) => (
                    <div
                        key={bookmark.id}
                        className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-gray-900 mb-1 truncate">
                                    {bookmark.title}
                                </h3>
                                <a
                                    href={bookmark.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-600 hover:text-blue-800 text-sm truncate block hover:underline"
                                >
                                    {bookmark.url}
                                </a>
                                <p className="text-xs text-gray-500 mt-2">
                                    Added {new Date(bookmark.created_at).toLocaleDateString()}
                                </p>
                            </div>

                            <button
                                onClick={() => handleDelete(bookmark.id)}
                                disabled={deletingId === bookmark.id}
                                className="flex-shrink-0 text-red-600 hover:text-red-800 hover:bg-red-50 p-2 rounded-lg transition disabled:opacity-50"
                                title="Delete bookmark"
                            >
                                {deletingId === bookmark.id ? (
                                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle
                                            className="opacity-25"
                                            cx="12"
                                            cy="12"
                                            r="10"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        />
                                        <path
                                            className="opacity-75"
                                            fill="currentColor"
                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                        />
                                    </svg>
                                ) : (
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth={2}
                                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                        />
                                    </svg>
                                )}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
