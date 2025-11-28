"use client"

import Link from 'next/link'
import { Info, Pencil, Plus } from 'lucide-react'
import { useState } from 'react'
import InstallationModal from './InstallationModal'
import ProjectModal from './ProjectModal'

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
    const [editingProject, setEditingProject] = useState<Project | null>(null)
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

    return (
        <>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Your Projects</h1>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors shadow-sm"
                >
                    <Plus size={20} />
                    Create Project
                </button>
            </div>

            {projects.length === 0 ? (
                <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
                    <h3 className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">No projects</h3>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Get started by creating a new project.</p>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="mt-6 inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        <Plus className="-ml-1 mr-2 h-5 w-5" aria-hidden="true" />
                        Create Project
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {projects.map((project) => (
                        <div
                            key={project.id}
                            className="group relative bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-200"
                        >
                            <Link href={`/projects/${project.id}`} className="block p-6">
                                <h5 className="mb-2 text-xl font-bold tracking-tight text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors pr-16">
                                    {project.name}
                                </h5>
                                <p className="font-normal text-gray-700 dark:text-gray-400 mb-4 truncate">
                                    {project.domain}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-500">
                                    Created {new Date(project.created_at).toLocaleDateString()}
                                </p>
                            </Link>
                            <div className="absolute top-6 right-6 flex gap-2 z-10">
                                <button
                                    onClick={(e) => {
                                        e.preventDefault()
                                        setEditingProject(project)
                                    }}
                                    className="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors p-1"
                                    title="Edit Project"
                                >
                                    <Pencil size={18} />
                                </button>
                                <button
                                    onClick={(e) => {
                                        e.preventDefault()
                                        setSelectedProjectId(project.id)
                                    }}
                                    className="text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors p-1"
                                    title="Installation Instructions"
                                >
                                    <Info size={20} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {selectedProjectId && (
                <InstallationModal
                    isOpen={!!selectedProjectId}
                    onClose={() => setSelectedProjectId(null)}
                    projectId={selectedProjectId}
                />
            )}

            <ProjectModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
            />

            {editingProject && (
                <ProjectModal
                    isOpen={!!editingProject}
                    onClose={() => setEditingProject(null)}
                    project={editingProject}
                />
            )}
        </>
    )
}
