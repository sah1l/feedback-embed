"use client"

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function NavLinks({ isLoggedIn }: { isLoggedIn: boolean }) {
    const pathname = usePathname()

    const commonLinks = (
        <>
            <Link
                href="/getting-started"
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${pathname === '/getting-started'
                        ? 'border-indigo-500 text-gray-900 dark:text-white'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white dark:hover:border-gray-600'
                    }`}
            >
                Getting Started
            </Link>
            <Link
                href="/pricing"
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${pathname === '/pricing'
                        ? 'border-indigo-500 text-gray-900 dark:text-white'
                        : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white dark:hover:border-gray-600'
                    }`}
            >
                Pricing
            </Link>
        </>
    )

    if (isLoggedIn) {
        return (
            <>
                <Link
                    href="/dashboard"
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${pathname === '/dashboard'
                            ? 'border-indigo-500 text-gray-900 dark:text-white'
                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white dark:hover:border-gray-600'
                        }`}
                >
                    Dashboard
                </Link>
                <Link
                    href="/projects"
                    className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium ${pathname.startsWith('/projects')
                            ? 'border-indigo-500 text-gray-900 dark:text-white'
                            : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700 dark:text-gray-300 dark:hover:text-white dark:hover:border-gray-600'
                        }`}
                >
                    Projects
                </Link>
                {commonLinks}
            </>
        )
    }

    return commonLinks
}
