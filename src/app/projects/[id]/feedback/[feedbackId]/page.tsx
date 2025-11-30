import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import FeedbackDetail from '@/components/feedback/FeedbackDetail'
import ProjectHeader from '@/components/projects/ProjectHeader'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default async function FeedbackDetailPage({
    params
}: {
    params: Promise<{ id: string, feedbackId: string }>
}) {
    const supabase = await createClient()
    const { id: projectId, feedbackId } = await params

    // Fetch User
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return notFound()

    // Fetch Feedback
    const { data: feedback } = await supabase
        .from('feedbacks')
        .select('*')
        .eq('id', feedbackId)
        .eq('project_id', projectId)
        .single()

    if (!feedback) notFound()

    // Fetch Project (for header)
    const { data: project } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single()

    return (
        <div className="max-w-7xl mx-auto py-10 sm:px-6 lg:px-8">
            <div className="px-4 sm:px-0">
                <ProjectHeader project={project} />

                <div className="mt-6 mb-6">
                    <Link
                        href={`/projects/${projectId}`}
                        className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                    >
                        <ChevronLeft className="h-4 w-4 mr-1" />
                        Back to Feedbacks
                    </Link>
                </div>

                <FeedbackDetail
                    feedback={feedback}
                    projectId={projectId}
                    currentUserEmail={user.email || 'Unknown'}
                />
            </div>
        </div>
    )
}
