"use client"

import { useState, useEffect } from 'react'
import { Trash2, UserPlus, Mail } from 'lucide-react'

interface Member {
    project_id: string
    user_id: string
    role: 'owner' | 'admin' | 'editor' | 'viewer'
    email?: string
    created_at: string
}

export default function ProjectMembers({ projectId }: { projectId: string }) {
    const [members, setMembers] = useState<Member[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [inviteEmail, setInviteEmail] = useState('')
    const [inviteRole, setInviteRole] = useState('viewer')
    const [isInviting, setIsInviting] = useState(false)

    const fetchMembers = async () => {
        try {
            const res = await fetch(`/api/projects/${projectId}/members`)
            const data = await res.json()
            if (data.members) setMembers(data.members)
        } catch (error) {
            console.error('Failed to fetch members', error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        fetchMembers()
    }, [projectId])

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsInviting(true)
        try {
            const res = await fetch(`/api/projects/${projectId}/members`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: inviteEmail, role: inviteRole })
            })
            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Failed to invite')

            setInviteEmail('')
            fetchMembers() // Refresh list
            alert('User invited successfully!')
        } catch (error: any) {
            alert(error.message)
        } finally {
            setIsInviting(false)
        }
    }

    const handleRemove = async (userId: string) => {
        if (!confirm('Are you sure you want to remove this member?')) return
        try {
            const res = await fetch(`/api/projects/${projectId}/members`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ user_id: userId })
            })
            if (!res.ok) throw new Error('Failed to remove')
            fetchMembers()
        } catch (error) {
            alert('Failed to remove member')
        }
    }

    if (isLoading) return <div>Loading members...</div>

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 shadow sm:rounded-lg p-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4">Invite Member</h3>
                <form onSubmit={handleInvite} className="flex gap-4 items-end">
                    <div className="flex-1">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                        <input
                            type="email"
                            id="email"
                            required
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm p-2 border"
                            placeholder="colleague@example.com"
                        />
                    </div>
                    <div>
                        <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                        <select
                            id="role"
                            value={inviteRole}
                            onChange={(e) => setInviteRole(e.target.value)}
                            className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm p-2 border"
                        >
                            <option value="viewer">Viewer</option>
                            <option value="editor">Editor</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        disabled={isInviting}
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                    >
                        <UserPlus className="mr-2 h-4 w-4" />
                        {isInviting ? 'Inviting...' : 'Invite'}
                    </button>
                </form>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md">
                <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                    {members.map((member) => (
                        <li key={member.user_id} className="px-6 py-4 flex items-center justify-between">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <span className="inline-block h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-gray-500 dark:text-gray-300">
                                        <Mail size={20} />
                                    </span>
                                </div>
                                <div className="ml-4">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                        {member.email || 'Unknown User'}
                                    </div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                        {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                                    </div>
                                </div>
                            </div>
                            {member.role !== 'owner' && (
                                <button
                                    onClick={() => handleRemove(member.user_id)}
                                    className="text-red-600 hover:text-red-900 dark:hover:text-red-400"
                                >
                                    <Trash2 size={18} />
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    )
}
