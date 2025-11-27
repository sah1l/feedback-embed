import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const {
            project_id,
            type,
            message,
            screenshot,
            url,
            user_agent,
            external_user_id,
            additional_info
        } = body;

        const supabase = createAdminClient();

        let screenshot_url = null;

        if (screenshot) {
            // Decode base64
            const base64Data = screenshot.replace(/^data:image\/\w+;base64,/, '');
            const buffer = Buffer.from(base64Data, 'base64');

            const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.png`;

            const { error: uploadError } = await supabase.storage
                .from('feedback-screenshots')
                .upload(fileName, buffer, {
                    contentType: 'image/png',
                    upsert: false
                });

            if (uploadError) {
                console.error('Upload error:', uploadError);
                return NextResponse.json({ error: 'Failed to upload screenshot' }, { status: 500 });
            }

            const { data: { publicUrl } } = supabase.storage
                .from('feedback-screenshots')
                .getPublicUrl(fileName);

            screenshot_url = publicUrl;
        }

        const { error: insertError } = await supabase
            .from('feedbacks')
            .insert({
                project_id,
                type,
                message,
                screenshot_url,
                url,
                user_agent,
                external_user_id,
                additional_info
            });

        if (insertError) {
            console.error('Insert error:', insertError);
            return NextResponse.json({ error: 'Failed to save feedback' }, { status: 500 });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('API error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function OPTIONS(request: Request) {
    return new NextResponse(null, {
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
    });
}
