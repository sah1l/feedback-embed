"use client"

import Link from 'next/link'
import { Info } from 'lucide-react'
import { useState } from 'react'
import InstallationModal from './InstallationModal'

interface ProjectHeaderProps {
    project: {
        id: string
        name: string
        domain: string
    }
}

export default function ProjectHeader({ project }: ProjectHeaderProps) {
    const [isModalOpen, setIsModalOpen] = useState(false)

    return (
        <div className="mb-8">
            <Link href="/projects" className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 mb-4 inline-flex items-center text-sm font-medium transition-colors">
                &larr; Back to Projects
            </Link>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">{project.name}</h1>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                            title="Installation Instructions"
                        >
                            <Info size={24} />
                        </button>
                    </div>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">{project.domain}</p>
                </div>
                <div className="bg-gray-100 dark:bg-gray-800 p-3 rounded-lg text-sm font-mono border border-gray-200 dark:border-gray-700">
                    <p className="text-gray-500 dark:text-gray-400 text-xs mb-1 uppercase tracking-wider">Project ID</p>
                    <p className="select-all text-gray-900 dark:text-gray-200 font-medium">{project.id}</p>
                </div>
            </div>

            <InstallationModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                projectId={project.id}
            />
        </div>
    )
}
