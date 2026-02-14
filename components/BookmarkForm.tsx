'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import type { Bookmark } from '@/types/database'

interface BookmarkFormProps {
    onBookmarkAdded: (bookmark: Bookmark) => void
}

export default function BookmarkForm({ onBookmarkAdded }: BookmarkFormProps) {
    const [url, setUrl] = useState('')
    const [title, setTitle] = useState('')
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

            const { data, error: insertError } = await supabase
                .from('bookmarks')
                .insert({
                    url: url.trim(),
                    title: title.trim(),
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
        } catch (err: any) {
            setError(err.message || 'Failed to add bookmark')
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Add New Bookmark</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                        Title
                    </label>
                    <input
                        type="text"
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="My Awesome Website"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        disabled={isSubmitting}
                    />
                </div>

                <div>
                    <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-1">
                        URL
                    </label>
                    <input
                        type="text"
                        id="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://example.com"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                        disabled={isSubmitting}
                    />
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isSubmitting ? 'Adding...' : 'Add Bookmark'}
                </button>
            </form>
        </div>
    )
}
