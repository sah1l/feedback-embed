"use client"

import { useRouter, useSearchParams } from 'next/navigation'

export default function ProjectTabs({ projectId }: { projectId: string }) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const currentTab = searchParams.get('tab') || 'feedbacks'

    const tabs = [
        { id: 'feedbacks', name: 'Feedbacks' },
        { id: 'members', name: 'Members' },
    ]

    const handleTabClick = (tabId: string) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set('tab', tabId)
        router.push(`/projects/${projectId}?${params.toString()}`)
    }

    return (
        <div className="border-b border-gray-200 dark:border-gray-700 mb-6">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                {tabs.map((tab) => (
                    <button
                        key={tab.name}
                        onClick={() => handleTabClick(tab.id)}
                        className={`
                            whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm
                            ${currentTab === tab.id
                                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'}
                        `}
                    >
                        {tab.name}
                    </button>
                ))}
            </nav>
        </div>
    )
}
