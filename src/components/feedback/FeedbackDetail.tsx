"use client"

import { useState, useRef, useEffect } from 'react'
import { Check, Clock, Archive, Send, User } from 'lucide-react'
import FeedbackScreenshot from '@/components/projects/FeedbackScreenshot'

interface Feedback {
    id: string
    message: string
    type: string
    status: string
    created_at: string
    external_user_id?: string
    additional_info?: Record<string, any>
    url?: string
    screenshot_url?: string
}

interface Comment {
    id: string
    content: string
    created_at: string
    user_id: string
    email?: string // Populated on frontend
}

interface Member {
    user_id: string
    email: string
}

export default function FeedbackDetail({
    feedback: initialFeedback,
    projectId,
    currentUserEmail
}: {
    feedback: Feedback,
    projectId: string,
    currentUserEmail: string
}) {
    const [feedback, setFeedback] = useState(initialFeedback)
    const [comments, setComments] = useState<Comment[]>([])
    const [members, setMembers] = useState<Member[]>([])
    const [newComment, setNewComment] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [mentionQuery, setMentionQuery] = useState<string | null>(null)

    // Fetch comments and members on mount
    useEffect(() => {
        const fetchData = async () => {
            const [commentsRes, membersRes] = await Promise.all([
                fetch(`/api/comments?feedback_id=${feedback.id}`),
                fetch(`/api/projects/${projectId}/members`)
            ])

            const commentsData = await commentsRes.json()
            const membersData = await membersRes.json()

            if (membersData.members) setMembers(membersData.members)

            if (commentsData.comments) {
                // Map user_ids to emails
                const memberMap = new Map(membersData.members?.map((m: Member) => [m.user_id, m.email]) || [])
                const enrichedComments = commentsData.comments.map((c: any) => ({
                    ...c,
                    email: memberMap.get(c.user_id) || 'Unknown User'
                }))
                setComments(enrichedComments)
            }
        }
        fetchData()
    }, [feedback.id, projectId])

    const handleStatusChange = async (newStatus: string) => {
        try {
            const res = await fetch(`/api/feedback/${feedback.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: newStatus })
            })
            if (!res.ok) throw new Error('Failed to update status')
            setFeedback({ ...feedback, status: newStatus })
        } catch (error) {
            alert('Failed to update status')
        }
    }

    const handleCommentSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!newComment.trim()) return

        setIsSubmitting(true)
        try {
            // Find mentions
            const mentions: string[] = []
            members.forEach(m => {
                if (newComment.includes(`@${m.email}`)) {
                    mentions.push(m.user_id)
                }
            })

            const res = await fetch('/api/comments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    feedback_id: feedback.id,
                    content: newComment,
                    mentions
                })
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error)

            const newCommentObj = {
                ...data.comment,
                email: currentUserEmail
            }
            setComments([...comments, newCommentObj])
            setNewComment('')
        } catch (error) {
            alert('Failed to post comment')
        } finally {
            setIsSubmitting(false)
        }
    }

    // Simple mention logic
    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const val = e.target.value
        setNewComment(val)

        // Check for @
        const lastWord = val.split(' ').pop()
        if (lastWord && lastWord.startsWith('@')) {
            setMentionQuery(lastWord.slice(1))
        } else {
            setMentionQuery(null)
        }
    }

    const insertMention = (email: string) => {
        const words = newComment.split(' ')
        words.pop() // Remove partial mention
        words.push(`@${email} `)
        setNewComment(words.join(' '))
        setMentionQuery(null)
    }

    const filteredMembers = mentionQuery
        ? members.filter(m => m.email.toLowerCase().includes(mentionQuery.toLowerCase()))
        : []

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left: Feedback Details */}
            <div className="lg:col-span-2 space-y-6">
                <div className="bg-white dark:bg-gray-800 shadow sm:rounded-lg p-6">
                    <div className="flex justify-between items-start mb-4">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Feedback Details</h2>
                        <div className="flex gap-2">
                            <button
                                onClick={() => handleStatusChange('new')}
                                className={`px-3 py-1 rounded-full text-sm font-medium border ${feedback.status === 'new' ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}
                            >
                                New
                            </button>
                            <button
                                onClick={() => handleStatusChange('processed')}
                                className={`px-3 py-1 rounded-full text-sm font-medium border ${feedback.status === 'processed' ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}`}
                            >
                                Processed
                            </button>
                            <button
                                onClick={() => handleStatusChange('archived')}
                                className={`px-3 py-1 rounded-full text-sm font-medium border ${feedback.status === 'archived' ? 'bg-gray-200 text-gray-800 border-gray-300' : 'bg-gray-100 text-gray-600 border-gray-200'}`}
                            >
                                Archived
                            </button>
                        </div>
                    </div>

                    <div className="prose dark:prose-invert max-w-none mb-6">
                        <p className="whitespace-pre-wrap">{feedback.message}</p>
                    </div>

                    {feedback.screenshot_url && (
                        <div className="mb-6">
                            <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Screenshot</h4>
                            <div className="border rounded-lg overflow-hidden">
                                <FeedbackScreenshot src={feedback.screenshot_url} alt="Screenshot" />
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <span className="block text-gray-500 dark:text-gray-400">Reporter</span>
                            <span className="font-medium text-gray-900 dark:text-white">{feedback.external_user_id || 'Anonymous'}</span>
                        </div>
                        <div>
                            <span className="block text-gray-500 dark:text-gray-400">URL</span>
                            <a href={feedback.url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline truncate block">
                                {feedback.url}
                            </a>
                        </div>
                        {/* Additional Info */}
                        {feedback.additional_info && Object.entries(feedback.additional_info).map(([key, value]) => (
                            <div key={key}>
                                <span className="block text-gray-500 dark:text-gray-400 capitalize">{key}</span>
                                <span className="font-medium text-gray-900 dark:text-white">{String(value)}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right: Comments */}
            <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 shadow sm:rounded-lg p-6 flex flex-col h-[600px]">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Comments</h3>

                    <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
                        {comments.length === 0 && (
                            <p className="text-gray-500 text-center py-8">No comments yet.</p>
                        )}
                        {comments.map((comment) => (
                            <div key={comment.id} className="flex gap-3">
                                <div className="flex-shrink-0">
                                    <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300">
                                        <User size={14} />
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                                        <div className="flex justify-between items-baseline mb-1">
                                            <span className="text-sm font-medium text-gray-900 dark:text-white">{comment.email}</span>
                                            <span className="text-xs text-gray-500">{new Date(comment.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{comment.content}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="relative">
                        {mentionQuery !== null && filteredMembers.length > 0 && (
                            <div className="absolute bottom-full left-0 w-full bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg mb-2 max-h-40 overflow-y-auto z-10">
                                {filteredMembers.map(m => (
                                    <button
                                        key={m.user_id}
                                        onClick={() => insertMention(m.email)}
                                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-900 dark:text-white"
                                    >
                                        {m.email}
                                    </button>
                                ))}
                            </div>
                        )}
                        <form onSubmit={handleCommentSubmit}>
                            <textarea
                                value={newComment}
                                onChange={handleInputChange}
                                placeholder="Write a comment... Use @ to mention"
                                className="w-full rounded-md border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-3 min-h-[100px]"
                            />
                            <div className="mt-2 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !newComment.trim()}
                                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                                >
                                    <Send className="mr-2 h-4 w-4" />
                                    Post
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}
