export interface Bookmark {
    id: string
    user_id: string
    url: string
    title: string
    created_at: string
    image_url?: string | null
    description?: string | null
    tags?: string[] | null
}

export interface Database {
    public: {
        Tables: {
            bookmarks: {
                Row: Bookmark
                Insert: Omit<Bookmark, 'id' | 'created_at'>
                Update: Partial<Omit<Bookmark, 'id' | 'user_id'>>
            }
        }
    }
}
