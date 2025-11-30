"use client"

import { MessageSquare, Bug, Lightbulb, Activity, AlertCircle } from 'lucide-react'

interface StatsCardsProps {
    totalGeneral: number
    totalBugs: number
    totalIdeas: number
    recentActivity: number
    unprocessedCount: number
}

export default function StatsCards({ totalGeneral, totalBugs, totalIdeas, recentActivity, unprocessedCount }: StatsCardsProps) {
    const stats = [
        {
            name: 'Unprocessed',
            value: unprocessedCount,
            icon: AlertCircle,
            color: 'text-orange-600',
            bgColor: 'bg-orange-100 dark:bg-orange-900/20',
        },
        {
            name: 'Feedbacks',
            value: totalGeneral,
            icon: MessageSquare,
            color: 'text-green-600',
            bgColor: 'bg-green-100 dark:bg-green-900/20',
        },
        {
            name: 'Bugs Reported',
            value: totalBugs,
            icon: Bug,
            color: 'text-red-600',
            bgColor: 'bg-red-100 dark:bg-red-900/20',
        },
        {
            name: 'Feature Requests',
            value: totalIdeas,
            icon: Lightbulb,
            color: 'text-yellow-600',
            bgColor: 'bg-yellow-100 dark:bg-yellow-900/20',
        },
    ]

    return (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((item) => (
                <div
                    key={item.name}
                    className="relative overflow-hidden rounded-lg bg-white dark:bg-gray-800 px-4 pt-5 pb-12 shadow sm:px-6 sm:pt-6"
                >
                    <dt>
                        <div className={`absolute rounded-md p-3 ${item.bgColor}`}>
                            <item.icon className={`h-6 w-6 ${item.color}`} aria-hidden="true" />
                        </div>
                        <p className="ml-16 truncate text-sm font-medium text-gray-500 dark:text-gray-400">
                            {item.name}
                        </p>
                    </dt>
                    <dd className="ml-16 flex items-baseline pb-1 sm:pb-7">
                        <p className="text-2xl font-semibold text-gray-900 dark:text-white">{item.value}</p>
                    </dd>
                </div>
            ))}
        </div>
    )
}
