'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import type { Bookmark } from '@/types/database'

import type { User } from '@supabase/supabase-js'

interface BookmarkFormProps {
    user: User
    onBookmarkAdded: (bookmark: Bookmark) => void
}

export default function BookmarkForm({ user, onBookmarkAdded }: BookmarkFormProps) {
    const [url, setUrl] = useState('')
    const [title, setTitle] = useState('')
    const [tagsInput, setTagsInput] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const supabase = createClient()

    const isValidUrl = (urlString: string) => {
        try {
            new URL(urlString)
            return true
        } catch {
            return false
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError(null)

        // Validation
        if (!title.trim()) {
            setError('Title is required')
            return
        }

        if (!url.trim()) {
            setError('URL is required')
            return
        }

        if (!isValidUrl(url)) {
            setError('Please enter a valid URL (e.g., https://example.com)')
            return
        }

        try {
            setIsSubmitting(true)

            // Fetch metadata
            let metadata = { image: null, description: null }
            try {
                const metaRes = await fetch('/api/metadata', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ url: url.trim() }),
                })
                if (metaRes.ok) {
                    metadata = await metaRes.json()
                }
            } catch (error) {
                console.error('Failed to fetch metadata:', error)
            }

            const tagsArray = tagsInput.split(',').map((t) => t.trim()).filter(Boolean)

            const { data, error: insertError } = await supabase
                .from('bookmarks')
                .insert({
                    url: url.trim(),
                    title: title.trim(),
                    user_id: user.id,
                    image_url: metadata.image,
                    description: metadata.description,
                    tags: tagsArray,
                })
                .select()
                .single()

            if (insertError) {
                throw insertError
            }

            if (data) {
                onBookmarkAdded(data)
            }

            // Reset form
            setUrl('')
            setTitle('')
            setTagsInput('')
        } catch (err: any) {
            setError(err.message || 'Failed to add bookmark')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-300">
            <div className="mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Add New Bookmark</h2>
                <p className="text-sm text-gray-600 dark:text-gray-400">Paste a URL and give it a descriptive title.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="url" className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                            URL
                        </label>
                        <input
                            type="text"
                            id="url"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://example.com"
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm font-sans placeholder:text-gray-400 placeholder:italic placeholder:font-serif bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            disabled={isSubmitting}
                        />
                    </div>

                    <div>
                        <label htmlFor="title" className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                            Title
                        </label>
                        <input
                            type="text"
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="My Favorite Article"
                            className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm font-sans placeholder:text-gray-400 placeholder:italic placeholder:font-serif bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                            disabled={isSubmitting}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="tags" className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">
                        Tags (Optional)
                    </label>
                    <input
                        type="text"
                        id="tags"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                        placeholder="design, coding, inspiration"
                        className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition text-sm font-sans placeholder:text-gray-400 placeholder:italic placeholder:font-serif bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        disabled={isSubmitting}
                    />
                </div>

                <div className="flex justify-center pt-2">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-8 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-sm hover:shadow-md"
                    >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M17 3H7c-1.1 0-2 .9-2 2v16l7-3 7 3V5c0-1.1-.9-2-2-2z" />
                        </svg>
                        {isSubmitting ? 'Adding...' : 'Add Bookmark'}
                    </button>
                </div>
            </form>
        </div>
    )
}
