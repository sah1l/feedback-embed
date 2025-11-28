import { createClient } from '@/lib/supabase/server'

import ProjectList from '@/components/projects/ProjectList'
import { redirect } from 'next/navigation'
import { Metadata } from 'next'

export const metadata: Metadata = {
    title: "Projects | Feedbacks",
}

export default async function Projects() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: projects } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })

    return (
        <div className="max-w-7xl mx-auto py-10 sm:px-6 lg:px-8">
            <div className="px-4 sm:px-0">
                <ProjectList projects={projects || []} />
            </div>
        </div>
    )
}
