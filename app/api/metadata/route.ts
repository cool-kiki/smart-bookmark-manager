import { NextResponse } from 'next/server'
import * as cheerio from 'cheerio'

export async function POST(request: Request) {
    try {
        const { url } = await request.json()

        if (!url) {
            return NextResponse.json({ error: 'URL is required' }, { status: 400 })
        }

        // Add a user agent to avoid being blocked by some sites
        const res = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        })
        const html = await res.text()
        const $ = cheerio.load(html)

        const title = $('meta[property="og:title"]').attr('content') || $('title').text()
        const description = $('meta[property="og:description"]').attr('content') || $('meta[name="description"]').attr('content')
        const image = $('meta[property="og:image"]').attr('content')

        return NextResponse.json({
            title: title?.trim() || '',
            description: description?.trim() || '',
            image: image || null
        })
    } catch (error) {
        console.error('Error fetching metadata:', error)
        // Return nulls instead of error so the UI can just show default state
        return NextResponse.json({ title: '', description: '', image: null })
    }
}
