"use client"

import { useSearchParams, usePathname, useRouter } from 'next/navigation'
import { Search, Filter, ChevronLeft, ChevronRight, ExternalLink, RefreshCw, Image as ImageIcon } from 'lucide-react'
import Link from 'next/link'
import { useDebouncedCallback } from 'use-debounce'
import FeedbackScreenshot from './FeedbackScreenshot'

interface Feedback {
    id: string
    message: string
    type: string
    created_at: string
    external_user_id?: string
    additional_info?: Record<string, any>
    url?: string
    screenshot_url?: string
}

interface FeedbackTableProps {
    feedbacks: Feedback[]
    projectId: string
    totalCount: number
    currentPage: number
    itemsPerPage: number
}

export default function FeedbackTable({ feedbacks, projectId, totalCount, currentPage, itemsPerPage }: FeedbackTableProps) {
    const searchParams = useSearchParams()
    const pathname = usePathname()
    const { replace } = useRouter()

    const totalPages = Math.ceil(totalCount / itemsPerPage)

    const handleSearch = useDebouncedCallback((term: string) => {
        const params = new URLSearchParams(searchParams)
        params.set('page', '1')
        if (term) {
            params.set('query', term)
        } else {
            params.delete('query')
        }
        replace(`${pathname}?${params.toString()}`)
    }, 300)

    const handleFilter = (type: string) => {
        const params = new URLSearchParams(searchParams)
        params.set('page', '1')
        if (type && type !== 'all') {
            params.set('type', type)
        } else {
            params.delete('type')
        }
        replace(`${pathname}?${params.toString()}`)
    }

    const handleSort = (key: string) => {
        const params = new URLSearchParams(searchParams)
        const currentSort = params.get('sort')
        const currentOrder = params.get('order')

        if (currentSort === key) {
            params.set('order', currentOrder === 'asc' ? 'desc' : 'asc')
        } else {
            params.set('sort', key)
            params.set('order', 'desc')
        }
        replace(`${pathname}?${params.toString()}`)
    }

    const handlePageChange = (page: number) => {
        const params = new URLSearchParams(searchParams)
        params.set('page', page.toString())
        replace(`${pathname}?${params.toString()}`)
    }

    const handleRefresh = () => {
        const params = new URLSearchParams(searchParams)
        params.set('refresh', Date.now().toString())
        replace(`${pathname}?${params.toString()}`)
    }

    const getRelativeTime = (dateString: string) => {
        const date = new Date(dateString)
        const now = new Date()
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

        if (diffInSeconds < 60) {
            return 'just now'
        }

        const diffInMinutes = Math.floor(diffInSeconds / 60)
        if (diffInMinutes < 60) {
            return `${diffInMinutes}m ago`
        }

        const diffInHours = Math.floor(diffInMinutes / 60)
        if (diffInHours < 24) {
            return `${diffInHours}h ago`
        }

        const diffInDays = Math.floor(diffInHours / 24)
        if (diffInDays === 1) {
            return 'yesterday'
        }
        if (diffInDays < 7) {
            return `${diffInDays}d ago`
        }

        return date.toLocaleDateString()
    }

    return (
        <div className="space-y-4">
            {/* Controls */}
            <div className="flex flex-col sm:flex-row gap-4 justify-between">
                <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search feedback or email..."
                        defaultValue={searchParams.get('query')?.toString()}
                        onChange={(e) => handleSearch(e.target.value)}
                        className="pl-10 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2"
                    />
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleRefresh}
                        className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        title="Refresh data"
                    >
                        <RefreshCw className="h-4 w-4" />
                    </button>
                    <div className="relative">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400 pointer-events-none" />
                        <select
                            value={searchParams.get('type') || 'all'}
                            onChange={(e) => handleFilter(e.target.value)}
                            className="pl-9 block w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm py-2 appearance-none pr-8"
                        >
                            <option value="all">All Types</option>
                            <option value="feedback">Feedback</option>
                            <option value="bug">Bug</option>
                            <option value="idea">Idea</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 shadow-sm rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-900/50">
                            <tr>
                                <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-200"
                                    onClick={() => handleSort('type')}
                                >
                                    Type
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Message
                                </th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    Reporter
                                </th>
                                <th
                                    scope="col"
                                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-700 dark:hover:text-gray-200"
                                    onClick={() => handleSort('created_at')}
                                >
                                    Date
                                </th>
                                <th scope="col" className="relative px-6 py-3">
                                    <span className="sr-only">Screenshot</span>
                                </th>
                                <th scope="col" className="relative px-6 py-3">
                                    <span className="sr-only">View</span>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                            {feedbacks.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center">
                                        <div className="mx-auto h-12 w-12 text-gray-400 mb-3">
                                            <Search className="h-full w-full" />
                                        </div>
                                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">No results found</h3>
                                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                            No feedback matches your search or filter criteria.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                feedbacks.map((feedback) => (
                                    <tr key={feedback.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 inline-flex text-xs font-medium rounded-full capitalize border ${feedback.type === 'bug' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/30' :
                                                feedback.type === 'idea' ? 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400 dark:border-yellow-900/30' :
                                                    'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-900/30'
                                                }`}>
                                                {feedback.type}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 dark:text-white max-w-md truncate">{feedback.message}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-500 dark:text-gray-400">{feedback.external_user_id || 'Anonymous'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div
                                                className="text-sm text-gray-500 dark:text-gray-400 cursor-help border-b border-dotted border-gray-300 dark:border-gray-600 inline-block"
                                                title={new Date(feedback.created_at).toLocaleString()}
                                            >
                                                {getRelativeTime(feedback.created_at)}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            {feedback.screenshot_url && (
                                                <FeedbackScreenshot src={feedback.screenshot_url} alt="Feedback Screenshot">
                                                    <button className="cursor-pointer text-gray-400 hover:text-indigo-600 dark:text-gray-500 dark:hover:text-indigo-400 transition-colors" title="View Screenshot">
                                                        <ImageIcon size={16} />
                                                    </button>
                                                </FeedbackScreenshot>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex items-center justify-end gap-2">
                                                <Link
                                                    href={`/projects/${projectId}/feedback/${feedback.id}`}
                                                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 text-sm font-medium"
                                                >
                                                    View
                                                </Link>
                                                <Link
                                                    href={`/projects/${projectId}/feedback/${feedback.id}`}
                                                    target="_blank"
                                                    className="text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                                                    title="Open in new tab"
                                                >
                                                    <ExternalLink size={14} />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {feedbacks.length > 0 && (
                    <div className="bg-white dark:bg-gray-800 px-4 py-3 flex items-center justify-between border-t border-gray-200 dark:border-gray-700 sm:px-6">
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-gray-700 dark:text-gray-300">
                                    Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalCount)}</span> of <span className="font-medium">{totalCount}</span> results
                                </p>
                            </div>
                            <div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                    <button
                                        onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                                        disabled={currentPage === 1}
                                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                                    >
                                        <span className="sr-only">Previous</span>
                                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                    <button
                                        onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                                        disabled={currentPage === totalPages || totalPages === 0}
                                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                                    >
                                        <span className="sr-only">Next</span>
                                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                                    </button>
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
