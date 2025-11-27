"use client"

import Link from 'next/link'
import { Info } from 'lucide-react'
import { useState } from 'react'
import InstallationModal from './InstallationModal'

interface Project {
    id: string
    name: string
    domain: string
    created_at: string
}

interface ProjectListProps {
    projects: Project[]
}

export default function ProjectList({ projects }: ProjectListProps) {
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)

    return (
        <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                    <div
                        key={project.id}
                        className="group relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200"
                    >
                        <Link href={`/projects/${project.id}`} className="block p-6">
                            <h5 className="mb-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {project.name}
                            </h5>
                            <p className="font-normal text-gray-700 dark:text-gray-400 mb-4">
                                {project.domain}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-500">
                                Created {new Date(project.created_at).toLocaleDateString()}
                            </p>
                        </Link>
                        <button
                            onClick={(e) => {
                                e.preventDefault()
                                setSelectedProjectId(project.id)
                            }}
                            className="absolute top-6 right-6 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors z-10"
                            title="Installation Instructions"
                        >
                            <Info size={20} />
                        </button>
                    </div>
                ))}
            </div>

            {selectedProjectId && (
                <InstallationModal
                    isOpen={!!selectedProjectId}
                    onClose={() => setSelectedProjectId(null)}
                    projectId={selectedProjectId}
                />
            )}
        </>
    )
}
