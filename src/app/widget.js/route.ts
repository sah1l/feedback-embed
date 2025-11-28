import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import fs from 'fs';
import path from 'path';

export async function GET(request: NextRequest) {
    const projectId = request.nextUrl.searchParams.get('project_id');
    const referer = request.headers.get('referer');

    // If no project_id is provided, we can't validate. 
    // But maybe the user is accessing it directly?
    if (!projectId) {
        return new NextResponse('console.error("Feedback Widget: Missing project_id parameter in script URL. Please update your installation code from the dashboard.");', {
            headers: { 'Content-Type': 'application/javascript' }
        });
    }

    if (!referer) {
        // If accessed directly without referer, we might want to block or allow for testing?
        // User said "only be loaded if it is having the same domain".
        // No referer usually means direct access or privacy blocking. 
        // Safer to block if we want strict domain restriction.
        return new NextResponse('console.error("Feedback Widget: Access denied (No Referer)");', {
            headers: { 'Content-Type': 'application/javascript' }
        });
    }

    const supabase = createAdminClient();
    const { data: project, error } = await supabase
        .from('projects')
        .select('domain')
        .eq('id', projectId)
        .single();

    if (error || !project) {
        return new NextResponse('console.error("Feedback Widget: Invalid project ID");', {
            headers: { 'Content-Type': 'application/javascript' }
        });
    }

    // Domain check
    try {
        const refererUrl = new URL(referer);
        const refererOrigin = refererUrl.origin.toLowerCase(); // e.g. http://localhost:3000
        const refererHost = refererUrl.host.toLowerCase();     // e.g. localhost:3000

        // Split domains by comma and normalize each
        // We only remove trailing slash, but keep protocol if present
        const allowedDomains = project.domain.split(',').map((d: string) => d.trim().toLowerCase().replace(/\/$/, ''));

        // Check if referer matches any of the allowed domains
        const isMatch = allowedDomains.some((allowedDomain: string) => {
            if (!allowedDomain) return false;

            // If allowedDomain includes protocol (http:// or https://), match against origin (strict protocol)
            if (allowedDomain.startsWith('http://') || allowedDomain.startsWith('https://')) {
                return refererOrigin === allowedDomain;
            }

            // Otherwise, match against host (protocol agnostic)
            return refererHost === allowedDomain || refererHost.endsWith('.' + allowedDomain);
        });

        if (!isMatch) {
            return new NextResponse(`console.error("Feedback Widget: Domain mismatch. This widget is configured for [${allowedDomains.join(', ')}], but loaded on ${refererOrigin}");`, {
                headers: { 'Content-Type': 'application/javascript' }
            });
        }
    } catch (e) {
        return new NextResponse('console.error("Feedback Widget: Invalid referer URL");', {
            headers: { 'Content-Type': 'application/javascript' }
        });
    }

    // If valid, serve the file
    // We look for the file in widget/dist/widget.js
    // Note: In production (Vercel/Docker), we need to ensure this file exists.
    // Since we are running locally, it's fine. 
    // For deployment, we might need to copy it to a location accessible by the server function or bundle it.
    // But since this is a monorepo-ish structure, let's try reading from the path.
    const filePath = path.join(process.cwd(), 'widget/dist/widget.js');

    // Fallback to public/widget.js if we decide to keep it there but renamed?
    // No, let's stick to widget/dist/widget.js as the source of truth.

    try {
        if (!fs.existsSync(filePath)) {
            return new NextResponse('console.error("Feedback Widget: Source file not found");', {
                headers: { 'Content-Type': 'application/javascript' }
            });
        }

        const fileContent = fs.readFileSync(filePath, 'utf-8');
        return new NextResponse(fileContent, {
            headers: { 'Content-Type': 'application/javascript' }
        });
    } catch (e) {
        return new NextResponse('console.error("Feedback Widget: Failed to load widget source");', {
            headers: { 'Content-Type': 'application/javascript' }
        });
    }
}
