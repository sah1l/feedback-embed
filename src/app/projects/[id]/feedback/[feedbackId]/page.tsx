import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Metadata } from 'next'
import FeedbackScreenshot from '@/components/projects/FeedbackScreenshot'

export async function generateMetadata({ params }: { params: Promise<{ id: string, feedbackId: string }> }): Promise<Metadata> {
    const supabase = await createClient()
    const { feedbackId } = await params

    const { data: feedback } = await supabase
        .from('feedbacks')
        .select('message')
        .eq('id', feedbackId)
        .single()

    return {
        title: feedback?.message || 'Feedback Details',
    }
}

export default async function FeedbackPage({ params }: { params: Promise<{ id: string, feedbackId: string }> }) {
    const supabase = await createClient()
    const { id: projectId, feedbackId } = await params

    const { data: feedback } = await supabase
        .from('feedbacks')
        .select('*')
        .eq('id', feedbackId)
        .single()

    if (!feedback) {
        notFound()
    }

    return (
        <div className="max-w-7xl mx-auto py-10 sm:px-6 lg:px-8">
            <div className="px-4 sm:px-0">
                <div className="mb-8">
                    <Link href={`/projects/${projectId}`} className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 mb-4 inline-flex items-center text-sm font-medium transition-colors">
                        &larr; Back to Project
                    </Link>
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-3 mb-3">
                                <span className={`px-3 py-1 text-sm font-semibold rounded-full capitalize border
                  ${feedback.type === 'bug' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/30' :
                                        feedback.type === 'idea' ? 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-900/30' :
                                            'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/30'}`}>
                                    {feedback.type}
                                </span>
                                <span className="text-gray-500 dark:text-gray-400 text-sm">
                                    {new Date(feedback.created_at).toLocaleString()}
                                </span>
                            </div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 leading-tight">{feedback.message}</h1>
                        </div>
                    </div>
                </div>

                {feedback.screenshot_url ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Content - Screenshot */}
                        <div className="lg:col-span-2 space-y-8">
                            <FeedbackScreenshot
                                src={feedback.screenshot_url}
                                alt="Feedback Screenshot"
                            />
                        </div>

                        {/* Sidebar - Metadata */}
                        <div className="space-y-6">
                            <MetadataCard feedback={feedback} />
                        </div>
                    </div>
                ) : (
                    <div className="max-w-3xl">
                        {/* No Screenshot - Metadata at start */}
                        <MetadataCard feedback={feedback} />
                    </div>
                )}
            </div>
        </div>
    )
}

function MetadataCard({ feedback }: { feedback: any }) {
    return (
        <div className="bg-white dark:bg-gray-800 shadow-sm sm:rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Metadata</h3>
            </div>
            <div className="px-6 py-5 space-y-6">
                <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">URL</dt>
                    <dd className="text-sm text-gray-900 dark:text-white break-all font-mono bg-gray-50 dark:bg-gray-900 p-2 rounded border border-gray-100 dark:border-gray-700">{feedback.url}</dd>
                </div>
                <div>
                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">User Agent</dt>
                    <dd className="text-xs text-gray-600 dark:text-gray-300 font-mono break-all bg-gray-50 dark:bg-gray-900 p-2 rounded border border-gray-100 dark:border-gray-700">{feedback.user_agent}</dd>
                </div>
                {feedback.external_user_id && (
                    <div>
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">User ID</dt>
                        <dd className="text-sm text-gray-900 dark:text-white font-mono bg-gray-50 dark:bg-gray-900 p-2 rounded border border-gray-100 dark:border-gray-700">{feedback.external_user_id}</dd>
                    </div>
                )}
                {feedback.additional_info && (
                    <div>
                        <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Additional Info</dt>
                        <dd className="text-sm text-gray-900 dark:text-white font-mono whitespace-pre-wrap bg-gray-50 dark:bg-gray-900 p-2 rounded border border-gray-100 dark:border-gray-700 overflow-x-auto">
                            {JSON.stringify(feedback.additional_info, null, 2)}
                        </dd>
                    </div>
                )}
            </div>
        </div>
    )
}

