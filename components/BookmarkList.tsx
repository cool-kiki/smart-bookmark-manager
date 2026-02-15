'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import type { Bookmark } from '@/types/database'
import DeleteModal from './DeleteModal'

interface BookmarkListProps {
    bookmarks: Bookmark[]
    onBookmarkDeleted: (id: string) => void
    onBookmarkUpdated: (bookmark: Bookmark) => void
}

export default function BookmarkList({ bookmarks, onBookmarkDeleted, onBookmarkUpdated }: BookmarkListProps) {
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [generatingId, setGeneratingId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [showDeleteModal, setShowDeleteModal] = useState(false)
    const [bookmarkToDelete, setBookmarkToDelete] = useState<Bookmark | null>(null)
    const supabase = createClient()

    const handleDeleteClick = (bookmark: Bookmark) => {
        setBookmarkToDelete(bookmark)
        setShowDeleteModal(true)
    }

    const handleConfirmDelete = async () => {
        if (!bookmarkToDelete) return

        try {
            setDeletingId(bookmarkToDelete.id)
            setError(null)

            const { error: deleteError } = await supabase
                .from('bookmarks')
                .delete()
                .eq('id', bookmarkToDelete.id)

            if (deleteError) {
                throw deleteError
            }

            onBookmarkDeleted(bookmarkToDelete.id)
            setShowDeleteModal(false)
            setBookmarkToDelete(null)
        } catch (err: any) {
            setError(err.message || 'Failed to delete bookmark')
        } finally {
            setDeletingId(null)
        }
    }

    const handleCancelDelete = () => {
        setShowDeleteModal(false)
        setBookmarkToDelete(null)
    }

    const handleSummarize = async (bookmark: Bookmark) => {
        try {
            setGeneratingId(bookmark.id)
            const res = await fetch('/api/summarize', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url: bookmark.url }),
            })
            const data = await res.json()
            if (data.summary) {
                // Update Supabase
                const { error: updateError } = await supabase
                    .from('bookmarks')
                    .update({ description: data.summary })
                    .eq('id', bookmark.id)

                if (updateError) throw updateError

                // Update local state via parent
                onBookmarkUpdated({ ...bookmark, description: data.summary })
            }
        } catch (e: any) {
            console.error('Failed to summarize:', e)
            setError('Failed to generate summary')
        } finally {
            setGeneratingId(null)
        }
    }

    if (bookmarks.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-12 text-center transition-colors duration-300">
                <div className="w-20 h-20 bg-gray-50 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                    </svg>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No bookmarks yet</h3>
                <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                    Add your first bookmark to get started! Your saved links will appear here.
                </p>
            </div>
        )
    }

    return (
        <>
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        Recent Bookmarks
                        <span className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs px-2.5 py-0.5 rounded-full font-medium">
                            {bookmarks.length}
                        </span>
                    </h3>
                </div>

                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bookmarks.map((bookmark) => (
                        <div
                            key={bookmark.id}
                            className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col overflow-hidden"
                        >
                            {/* Image Header */}
                            {bookmark.image_url ? (
                                <div className="aspect-video w-full overflow-hidden relative bg-gray-100 dark:bg-gray-900">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={bookmark.image_url}
                                        alt={bookmark.title}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = 'none'
                                            const parent = (e.target as HTMLImageElement).parentElement
                                            if (parent) {
                                                parent.classList.add('flex', 'items-center', 'justify-center', 'bg-gradient-to-br', 'from-blue-50', 'to-blue-100', 'dark:from-blue-900/20', 'dark:to-blue-800/20')
                                                parent.innerHTML = `
                                                    <img src="https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}&sz=64" class="w-12 h-12 rounded-lg shadow-sm" alt="${bookmark.title} logo" />
                                                `
                                            }
                                        }}
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                </div>
                            ) : (
                                <div className="aspect-video w-full bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 flex items-center justify-center">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={`https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}&sz=64`}
                                        alt={`${bookmark.title} logo`}
                                        className="w-12 h-12 rounded-lg shadow-sm"
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).style.display = 'none';
                                            (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                                        }}
                                    />
                                    <svg className="w-12 h-12 text-blue-300 dark:text-blue-700 hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                    </svg>
                                </div>
                            )}

                            {/* Content */}
                            <div className="p-5 flex flex-col flex-1">
                                <div className="flex items-start gap-3 mb-2">
                                    {/* Small Favicon near title */}
                                    <img
                                        src={`https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}&sz=32`}
                                        alt=""
                                        className="w-5 h-5 rounded-sm flex-shrink-0 mt-0.5"
                                    />
                                    <h4 className="font-bold text-gray-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                        {bookmark.title}
                                    </h4>
                                </div>

                                {bookmark.description && (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 flex-1">
                                        {bookmark.description}
                                    </p>
                                )}

                                {/* Tags */}
                                {bookmark.tags && bookmark.tags.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {bookmark.tags.map((tag, index) => (
                                            <span
                                                key={index}
                                                className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[10px] px-2 py-1 rounded-full font-medium"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                                    {/* URL */}
                                    <a
                                        href={bookmark.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 text-xs font-medium truncate flex items-center gap-1.5 hover:underline group/link max-w-[70%]"
                                    >
                                        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                        </svg>
                                        <span className="truncate">{new URL(bookmark.url).hostname}</span>
                                    </a>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2">
                                        {/* AI Summary Button */}
                                        <button
                                            onClick={() => handleSummarize(bookmark)}
                                            disabled={generatingId === bookmark.id}
                                            className="text-gray-400 hover:text-purple-600 dark:hover:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/20 p-1.5 rounded-full transition opacity-0 group-hover:opacity-100 disabled:opacity-50"
                                            title="Generate AI Summary"
                                        >
                                            {generatingId === bookmark.id ? (
                                                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                            ) : (
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                                                </svg>
                                            )}
                                        </button>

                                        <span className="text-xs text-gray-400 dark:text-gray-500" suppressHydrationWarning>
                                            {new Date(bookmark.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </span>
                                        <button
                                            onClick={() => handleDeleteClick(bookmark)}
                                            className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 rounded-full transition"
                                            title="Delete bookmark"
                                        >
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Delete Modal */}
            <DeleteModal
                isOpen={showDeleteModal}
                bookmarkTitle={bookmarkToDelete?.title || ''}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
                isDeleting={deletingId !== null}
            />
        </>
    )
}
