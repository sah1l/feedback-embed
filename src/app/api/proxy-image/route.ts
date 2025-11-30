import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
    const url = request.nextUrl.searchParams.get('url');

    if (!url) {
        return new NextResponse('Missing url parameter', { status: 400 });
    }

    try {
        const response = await fetch(url);
        const blob = await response.blob();
        const headers = new Headers(response.headers);

        // Ensure CORS is allowed
        headers.set('Access-Control-Allow-Origin', '*');
        headers.set('Cache-Control', 'public, max-age=3600'); // Cache for 1 hour

        return new NextResponse(blob, {
            status: response.status,
            statusText: response.statusText,
            headers: headers
        });
    } catch (error) {
        console.error('Proxy error:', error);
        return new NextResponse('Failed to fetch image', { status: 500 });
    }
}
