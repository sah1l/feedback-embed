"use client"

import { X, Copy, Check } from 'lucide-react'
import { useState } from 'react'

interface InstallationModalProps {
    isOpen: boolean
    onClose: () => void
    projectId: string
}

export default function InstallationModal({ isOpen, onClose, projectId }: InstallationModalProps) {
    const [copied, setCopied] = useState<string | null>(null)

    if (!isOpen) return null

    const code = `<script>
  window.FEEDBACK_CONFIG = {
    project_id: "${projectId}"
  };
</script>
<script src="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/widget.js?project_id=${projectId}"></script>`

    const userCode = `// Option 1: Direct Config (Recommended for SSR)
<script>
  window.FEEDBACK_CONFIG = {
    project_id: "${projectId}",
    external_user_id: "USER_ID", // Optional: Add if user is logged in
    additional_info: {           // Optional: Add metadata
      plan: "premium"
    }
  };
</script>

// Option 2: Client-side (After login)
window.Offsprint.identify("USER_ID", {
  plan: "premium",
  role: "admin"
});`

    const tsCode = `// types.d.ts
interface Window {
  Offsprint: {
    open: () => void;
    close: () => void;
    identify: (userId: string, metadata?: Record<string, any>) => void;
  }
  FEEDBACK_CONFIG?: {
    project_id: string;
    external_user_id?: string;
    additional_info?: Record<string, any>;
  }
}`

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text)
        setCopied(text)
        setTimeout(() => setCopied(null), 2000)
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-2xl w-full border border-gray-200 dark:border-gray-700 flex flex-col max-h-[85vh]">
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 shrink-0">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Installation Instructions</h3>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                        <X size={20} />
                    </button>
                </div>
                <div className="p-6 overflow-y-auto">
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                        Add this code to your website's <code className="bg-gray-100 dark:bg-gray-700 px-1.5 py-0.5 rounded text-sm font-mono text-gray-800 dark:text-gray-200">&lt;body&gt;</code> tag:
                    </p>
                    <div className="relative group mb-8">
                        <pre className="bg-gray-900 dark:bg-black text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono leading-relaxed border border-gray-700 shadow-inner">
                            {code}
                        </pre>
                        <button
                            onClick={() => handleCopy(code)}
                            className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors"
                            title="Copy to clipboard"
                        >
                            {copied === code ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                    </div>

                    <h4 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Identify Users (Optional)</h4>
                    <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">
                        Call the <code>identify</code> method after your user logs in:
                    </p>
                    <div className="relative group mb-6">
                        <pre className="bg-gray-900 dark:bg-black text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono leading-relaxed border border-gray-700 shadow-inner">
                            {userCode}
                        </pre>
                        <button
                            onClick={() => handleCopy(userCode)}
                            className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors"
                            title="Copy to clipboard"
                        >
                            {copied === userCode ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                    </div>

                    <h4 className="text-base font-semibold text-gray-900 dark:text-white mb-3">TypeScript Support</h4>
                    <p className="text-gray-600 dark:text-gray-300 mb-4 text-sm">
                        Add this type definition to avoid TypeScript errors:
                    </p>
                    <div className="relative group">
                        <pre className="bg-gray-900 dark:bg-black text-gray-100 p-4 rounded-lg overflow-x-auto text-sm font-mono leading-relaxed border border-gray-700 shadow-inner">
                            {tsCode}
                        </pre>
                        <button
                            onClick={() => handleCopy(tsCode)}
                            className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-gray-600 text-white rounded-md transition-colors"
                            title="Copy to clipboard"
                        >
                            {copied === tsCode ? <Check size={16} /> : <Copy size={16} />}
                        </button>
                    </div>
                </div>
                <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}
