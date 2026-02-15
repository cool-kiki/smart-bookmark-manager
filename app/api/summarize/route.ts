import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    try {
        const { url, content } = await request.json()

        if (!url) {
            return NextResponse.json({ error: 'URL is required' }, { status: 400 })
        }

        // Mock AI Summary
        // In a real implementation, we would fetch the page content (if not provided)
        // and send it to an LLM (OpenAI/Gemini) to generate a summary.

        const mockSummary = "This is a smart AI-generated summary of the content. It highlights the key points, main arguments, and provides a concise overview of the article, helping you decide if it's worth reading in full. (Mock Response)"

        // simulate delay
        await new Promise(resolve => setTimeout(resolve, 1500))

        return NextResponse.json({
            summary: mockSummary,
        })
    } catch (error) {
        console.error('Error generating summary:', error)
        return NextResponse.json({ error: 'Failed to generate summary' }, { status: 500 })
    }
}
