import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const body = await request.json();
        const { feedback_id, content, mentions } = body; // mentions is array of user_ids

        // 1. Create Comment
        const { data: comment, error } = await supabase
            .from('comments')
            .insert({
                feedback_id,
                user_id: user.id,
                content
            })
            .select()
            .single();

        if (error) throw error;

        // 2. Create Notifications for Mentions
        if (mentions && Array.isArray(mentions) && mentions.length > 0) {
            const notifications = mentions.map((mentionedUserId: string) => ({
                user_id: mentionedUserId,
                type: 'mention',
                resource_id: feedback_id, // Link to the feedback
                content: `You were mentioned in a comment`,
                is_read: false
            }));

            const { error: notifError } = await supabase
                .from('notifications')
                .insert(notifications);

            if (notifError) console.error('Notification error:', notifError);
        }

        return NextResponse.json({ success: true, comment });
    } catch (error: any) {
        console.error('Comment error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function GET(request: Request) {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const feedback_id = searchParams.get('feedback_id');

    if (!feedback_id) {
        return NextResponse.json({ error: 'Missing feedback_id' }, { status: 400 });
    }

    const { data: comments, error } = await supabase
        .from('comments')
        .select('*')
        .eq('feedback_id', feedback_id)
        .order('created_at', { ascending: true });

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ comments });
}
