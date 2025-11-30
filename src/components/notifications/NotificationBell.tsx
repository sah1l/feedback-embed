"use client"

import { useState, useEffect, useRef } from 'react'
import { Bell } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface Notification {
    id: string
    type: string
    content: string
    resource_id: string
    is_read: boolean
    created_at: string
}

export default function NotificationBell() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [isOpen, setIsOpen] = useState(false)
    const dropdownRef = useRef<HTMLDivElement>(null)
    const router = useRouter()
    const supabase = createClient()

    const fetchNotifications = async () => {
        try {
            const res = await fetch('/api/notifications')
            const data = await res.json()
            if (data.notifications) setNotifications(data.notifications)
        } catch (error) {
            console.error('Failed to fetch notifications', error)
        }
    }

    useEffect(() => {
        fetchNotifications()
        // Poll every minute
        const interval = setInterval(fetchNotifications, 60000)
        return () => clearInterval(interval)
    }, [])

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const handleNotificationClick = async (notification: Notification) => {
        // Mark as read
        try {
            await fetch('/api/notifications', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: notification.id })
            })
            setNotifications(notifications.filter(n => n.id !== notification.id))
        } catch (error) {
            console.error('Failed to mark as read', error)
        }

        setIsOpen(false)

        // Navigate
        if (notification.type === 'comment' || notification.type === 'mention' || notification.type === 'feedback') {
            try {
                const { data: feedback } = await supabase
                    .from('feedbacks')
                    .select('project_id')
                    .eq('id', notification.resource_id)
                    .single()

                if (feedback) {
                    router.push(`/projects/${feedback.project_id}/feedback/${notification.resource_id}`)
                }
            } catch (e) {
                console.error('Failed to navigate', e)
            }
        } else if (notification.type === 'invite') {
            router.push(`/projects/${notification.resource_id}`)
        }
    }

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none"
            >
                <Bell size={20} />
                {notifications.length > 0 && (
                    <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-gray-900" />
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 z-50 ring-1 ring-black ring-opacity-5 focus:outline-none border border-gray-200 dark:border-gray-700">
                    <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-700">
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Notifications</h3>
                    </div>
                    {notifications.length === 0 ? (
                        <div className="px-4 py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                            No new notifications
                        </div>
                    ) : (
                        <ul className="max-h-96 overflow-y-auto">
                            {notifications.map((notification) => (
                                <li key={notification.id}>
                                    <button
                                        onClick={() => handleNotificationClick(notification)}
                                        className="w-full text-left px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors flex items-start gap-3 border-b border-gray-100 dark:border-gray-700 last:border-0"
                                    >
                                        <div className="flex-1">
                                            <p className="text-sm text-gray-900 dark:text-white line-clamp-2">{notification.content}</p>
                                            <p className="text-xs text-gray-500 mt-1">{new Date(notification.created_at).toLocaleDateString()}</p>
                                        </div>
                                        {!notification.is_read && (
                                            <span className="h-2 w-2 rounded-full bg-blue-600 mt-1.5 flex-shrink-0" />
                                        )}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    )
}
