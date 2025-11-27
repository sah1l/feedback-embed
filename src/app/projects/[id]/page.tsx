import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import ProjectHeader from '@/components/projects/ProjectHeader'
import FeedbackTable from '@/components/projects/FeedbackTable'

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const supabase = await createClient()
    const { id } = await params

    const { data: project } = await supabase
        .from('projects')
        .select('name')
        .eq('id', id)
        .single()

    return {
        title: project?.name || 'Project Dashboard',
    }
}

export default async function ProjectPage({
    params,
    searchParams
}: {
    params: Promise<{ id: string }>
    searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
    const supabase = await createClient()
    const { id } = await params
    const resolvedSearchParams = await searchParams

    // Fetch project
    const { data: project } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single()

    if (!project) {
        notFound()
    }

    // Parse Search Params
    const page = Number(resolvedSearchParams.page) || 1
    const itemsPerPage = 10
    const query = resolvedSearchParams.query?.toString() || ''
    const type = resolvedSearchParams.type?.toString() || 'all'
    const sort = resolvedSearchParams.sort?.toString() || 'created_at'
    const order = resolvedSearchParams.order?.toString() === 'asc' ? 'asc' : 'desc'

    // Build Query
    let dbQuery = supabase
        .from('feedbacks')
        .select('*', { count: 'exact' })
        .eq('project_id', id)

    // Filter by Type
    if (type !== 'all') {
        dbQuery = dbQuery.eq('type', type)
    }

    // Search (Simple ILIKE on message or email)
    if (query) {
        dbQuery = dbQuery.or(`message.ilike.%${query}%,external_user_id.ilike.%${query}%`)
    }

    // Sort
    dbQuery = dbQuery.order(sort, { ascending: order === 'asc' })

    // Pagination
    const from = (page - 1) * itemsPerPage
    const to = from + itemsPerPage - 1
    dbQuery = dbQuery.range(from, to)

    // Execute Query
    const { data: feedbacks, count } = await dbQuery

    return (
        <div className="max-w-7xl mx-auto py-10 sm:px-6 lg:px-8">
            <div className="px-4 sm:px-0">
                <ProjectHeader project={project} />

                {/* Feedback List */}
                <div className="mt-8">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Feedbacks</h3>
                    <FeedbackTable
                        feedbacks={feedbacks || []}
                        projectId={id}
                        totalCount={count || 0}
                        currentPage={page}
                        itemsPerPage={itemsPerPage}
                    />
                </div>
            </div>
        </div>
    )
}
