"use client"

import { useState, useRef, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { useTheme } from 'next-themes'
import Link from 'next/link'
import { Moon, Sun, LogOut, User as UserIcon, MessageSquarePlus } from 'lucide-react'

interface UserMenuProps {
    user: User
}

export default function UserMenu({ user }: UserMenuProps) {
    const [isOpen, setIsOpen] = useState(false)
    const { theme, setTheme } = useTheme()
    const menuRef = useRef<HTMLDivElement>(null)

    // Close menu when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => {
            document.removeEventListener("mousedown", handleClickOutside)
        }
    }, [])

    const handleFeedback = () => {
        setIsOpen(false)
        if (window.Offsprint) {
            window.Offsprint.open()
        }
    }

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 focus:outline-none"
            >
                {user.user_metadata.avatar_url ? (
                    <img
                        src={user.user_metadata.avatar_url}
                        alt="User Avatar"
                        className="h-9 w-9 rounded-full border border-gray-200 dark:border-gray-700 hover:ring-2 hover:ring-indigo-500 transition-all"
                    />
                ) : (
                    <div className="h-9 w-9 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300 hover:ring-2 hover:ring-indigo-500 transition-all">
                        <UserIcon size={18} />
                    </div>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-md bg-white dark:bg-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50 border border-gray-200 dark:border-gray-700 animate-in fade-in zoom-in-95 duration-100">
                    <div className="py-1">
                        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                            <p className="text-sm text-gray-900 dark:text-white font-medium truncate">
                                {user.user_metadata.full_name || 'User'}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                {user.email}
                            </p>
                        </div>

                        <div className="p-1">
                            <button
                                onClick={handleFeedback}
                                className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md flex items-center gap-2 transition-colors"
                            >
                                <MessageSquarePlus size={16} className="text-indigo-600 dark:text-indigo-400" />
                                Give Feedback
                            </button>
                        </div>

                        <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>

                        <div className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300">
                            <p className="mb-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Theme</p>
                            <div className="flex flex-col gap-1">
                                <button
                                    onClick={() => setTheme('light')}
                                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-sm ${theme === 'light' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                >
                                    <Sun size={14} />
                                    Light
                                </button>
                                <button
                                    onClick={() => setTheme('dark')}
                                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-sm ${theme === 'dark' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                >
                                    <Moon size={14} />
                                    Dark
                                </button>
                                <button
                                    onClick={() => setTheme('system')}
                                    className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-sm ${theme === 'system' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                >
                                    <span className="h-3.5 w-3.5 border-2 border-current rounded-sm flex items-center justify-center text-[8px] font-bold">A</span>
                                    System
                                </button>
                            </div>
                        </div>

                        <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>

                        <div className="p-1">
                            <form action="/auth/signout" method="post">
                                <button
                                    type="submit"
                                    className="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md flex items-center gap-2 transition-colors"
                                >
                                    <LogOut size={16} />
                                    Sign out
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
