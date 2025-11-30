import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Metadata } from 'next'
import StatsCards from '@/components/analytics/StatsCards'
import FeedbackChart from '@/components/analytics/FeedbackChart'
import TypeDistributionChart from '@/components/analytics/TypeDistributionChart'

export const metadata: Metadata = {
    title: "Dashboard | Feedbacks",
}

export default async function Dashboard() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch all projects for the user
    const { data: projects } = await supabase
        .from('projects')
        .select('id')

    const projectIds = projects?.map(p => p.id) || []

    // Fetch all feedbacks for these projects
    const { data: feedbacks } = await supabase
        .from('feedbacks')
        .select('*')
        .in('project_id', projectIds)
        .order('created_at', { ascending: true })

    // Calculate Stats
    const totalFeedbacks = feedbacks?.length || 0
    const totalBugs = feedbacks?.filter(f => f.type === 'bug').length || 0
    const totalIdeas = feedbacks?.filter(f => f.type === 'idea').length || 0
    const totalGeneral = feedbacks?.filter(f => f.type === 'feedback').length || 0
    const unprocessedCount = feedbacks?.filter(f => f.status === 'new').length || 0

    // Recent Activity (Last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const recentActivity = feedbacks?.filter(f => new Date(f.created_at) > sevenDaysAgo).length || 0

    // Prepare Chart Data (Last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const chartDataMap = new Map<string, number>()
    // Initialize last 30 days with 0
    for (let i = 0; i < 30; i++) {
        const d = new Date()
        d.setDate(d.getDate() - i)
        chartDataMap.set(d.toLocaleDateString(), 0)
    }

    feedbacks?.forEach(f => {
        const date = new Date(f.created_at).toLocaleDateString()
        if (chartDataMap.has(date)) {
            chartDataMap.set(date, (chartDataMap.get(date) || 0) + 1)
        }
    })

    const chartData = Array.from(chartDataMap.entries())
        .map(([date, count]) => ({ date, count }))
        .reverse()

    // Type Distribution Data
    const typeData = [
        { name: 'Feedback', value: totalGeneral },
        { name: 'Bug', value: totalBugs },
        { name: 'Idea', value: totalIdeas },
    ].filter(d => d.value > 0)

    return (
        <div className="max-w-7xl mx-auto py-10 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-8">Analytics Overview</h1>

            <div className="space-y-8">
                <StatsCards
                    totalGeneral={totalGeneral}
                    totalBugs={totalBugs}
                    totalIdeas={totalIdeas}
                    recentActivity={recentActivity}
                    unprocessedCount={unprocessedCount}
                />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <FeedbackChart data={chartData} />
                    <TypeDistributionChart data={typeData} />
                </div>
            </div>
        </div>
    )
}
