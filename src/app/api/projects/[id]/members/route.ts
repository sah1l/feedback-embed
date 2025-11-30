import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id: projectId } = await params;

    // Fetch members
    const { data: members, error } = await supabase
        .from('project_members')
        .select('*')
        .eq('project_id', projectId);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Fetch owner
    const { data: project } = await supabase.from('projects').select('user_id').eq('id', projectId).single();

    // Fetch all users to map emails (Admin)
    const adminSupabase = createAdminClient();
    const { data: { users }, error: usersError } = await adminSupabase.auth.admin.listUsers({ perPage: 1000 });

    if (usersError) return NextResponse.json({ error: usersError.message }, { status: 500 });

    const userMap = new Map(users.map(u => [u.id, u.email]));

    const result = members.map(m => ({
        ...m,
        email: userMap.get(m.user_id)
    }));

    // Add owner if not in list
    if (project && !result.find(m => m.user_id === project.user_id)) {
        result.unshift({
            project_id: projectId,
            user_id: project.user_id,
            role: 'owner',
            email: userMap.get(project.user_id),
            created_at: new Date().toISOString()
        });
    }

    return NextResponse.json({ members: result });
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id: projectId } = await params;
    const body = await request.json();
    const { email, role } = body;

    const adminSupabase = createAdminClient();
    const { data: { users } } = await adminSupabase.auth.admin.listUsers({ perPage: 1000 });
    const targetUser = users.find(u => u.email === email);

    if (!targetUser) {
        return NextResponse.json({ error: 'User not found. They must be registered first.' }, { status: 404 });
    }

    const { error } = await supabase
        .from('project_members')
        .insert({
            project_id: projectId,
            user_id: targetUser.id,
            role
        });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Notify
    await adminSupabase.from('notifications').insert({
        user_id: targetUser.id,
        type: 'invite',
        resource_id: projectId,
        content: `You have been invited to a project as ${role}`,
        is_read: false
    });

    return NextResponse.json({ success: true });
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id: projectId } = await params;
    const body = await request.json();
    const { user_id } = body;

    const { error } = await supabase
        .from('project_members')
        .delete()
        .eq('project_id', projectId)
        .eq('user_id', user_id);

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    return NextResponse.json({ success: true });
}
