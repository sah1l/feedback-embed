import { Metadata } from 'next'

export const metadata: Metadata = {
    title: "Getting Started - Feedbacks",
}

export default function GettingStarted() {
    return (
        <div className="bg-white dark:bg-gray-900 min-h-screen">
            <div className="mx-auto max-w-7xl px-6 py-12 sm:py-16 lg:px-8">
                <div className="mx-auto max-w-4xl">
                    <h1 className="text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl mb-6">
                        Getting Started
                    </h1>
                    <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
                        Integrate the Feedbacks widget into your application in minutes. Follow this guide to configure and customize the widget to fit your needs.
                    </p>

                    <div className="space-y-16">
                        {/* Installation */}
                        <section>
                            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
                                1. Installation
                            </h2>
                            <p className="text-gray-600 dark:text-gray-300 mb-6">
                                Add the following script tag to your application's <code className="text-indigo-600 dark:text-indigo-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">&lt;head&gt;</code> or <code className="text-indigo-600 dark:text-indigo-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">&lt;body&gt;</code>. Replace <code className="text-sm font-mono">YOUR_PROJECT_ID</code> with your actual project ID.
                            </p>
                            <div className="bg-gray-900 rounded-xl p-6 overflow-x-auto shadow-lg">
                                <pre className="text-gray-100 text-sm font-mono">
                                    <code>{`<script src="https://feedbacks.offsprint.xyz/widget.js?project_id=YOUR_PROJECT_ID"></script>`}</code>
                                </pre>
                            </div>
                        </section>

                        {/* Configuration */}
                        <section>
                            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
                                2. Configuration (Optional)
                            </h2>
                            <p className="text-gray-600 dark:text-gray-300 mb-6">
                                You can optionally configure the widget using <code className="text-indigo-600 dark:text-indigo-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">window.FEEDBACK_CONFIG</code>. The <strong>Project ID</strong> is automatically loaded from the script URL.
                            </p>
                            <div className="bg-gray-900 rounded-xl p-6 overflow-x-auto shadow-lg mb-8">
                                <pre className="text-gray-100 text-sm font-mono">
                                    <code>{`<script>
  window.FEEDBACK_CONFIG = {
    // project_id is loaded from the script URL
    external_user_id: "user_123",    // Optional: Identify your user
    hide_default_button: false,      // Optional: Hide the default floating button
    additional_info: {               // Optional: Any extra metadata
      plan: "pro",
      role: "admin"
    }
  };
</script>`}</code>
                                </pre>
                            </div>

                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Configuration Parameters</h3>
                            <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 rounded-lg">
                                <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-800">
                                        <tr>
                                            <th scope="col" className="py-3.5 pl-4 pr-3 text-left text-sm font-semibold text-gray-900 dark:text-white sm:pl-6">Parameter</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Type</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Required</th>
                                            <th scope="col" className="px-3 py-3.5 text-left text-sm font-semibold text-gray-900 dark:text-white">Description</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
                                        <tr>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-white sm:pl-6 font-mono">project_id</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400 font-mono">string</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400 font-medium">No</td>
                                            <td className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">Loaded automatically from the script URL. Can be overridden here.</td>
                                        </tr>
                                        <tr>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-white sm:pl-6 font-mono">external_user_id</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400 font-mono">string</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">No</td>
                                            <td className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">ID of the logged-in user in your system. Useful for tracking who sent feedback.</td>
                                        </tr>
                                        <tr>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-white sm:pl-6 font-mono">hide_default_button</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400 font-mono">boolean</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">No</td>
                                            <td className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">Set to <code className="text-xs bg-gray-100 dark:bg-gray-800 px-1 rounded">true</code> to hide the default floating button. Use this if you want to trigger the widget programmatically.</td>
                                        </tr>
                                        <tr>
                                            <td className="whitespace-nowrap py-4 pl-4 pr-3 text-sm font-medium text-gray-900 dark:text-white sm:pl-6 font-mono">additional_info</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400 font-mono">object</td>
                                            <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-500 dark:text-gray-400">No</td>
                                            <td className="px-3 py-4 text-sm text-gray-500 dark:text-gray-400">Any custom key-value pairs you want to attach to the feedback (e.g., user plan, role).</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* TypeScript Support */}
                        <section>
                            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
                                3. TypeScript Support
                            </h2>
                            <p className="text-gray-600 dark:text-gray-300 mb-6">
                                If you are using TypeScript, you might encounter type errors when accessing <code className="text-indigo-600 dark:text-indigo-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">window.FEEDBACK_CONFIG</code>. To fix this, add the following type definition to your project (e.g., in a <code className="text-sm font-mono">types.d.ts</code> file):
                            </p>
                            <div className="bg-gray-900 rounded-xl p-6 overflow-x-auto shadow-lg">
                                <pre className="text-gray-100 text-sm font-mono">
                                    <code>{`export {};

declare global {
  interface Window {
    FEEDBACK_CONFIG?: {
      project_id: string;
      external_user_id?: string;
      hide_default_button?: boolean;
      additional_info?: Record<string, any>;
    };
    Offsprint?: {
      open: () => void;
      close: () => void;
      identify: (userId: string, metadata?: Record<string, any>) => void;
    };
  }
}`}</code>
                                </pre>
                            </div>
                        </section>

                        {/* Programmatic Control */}
                        <section>
                            <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white mb-4">
                                4. Programmatic Control
                            </h2>
                            <p className="text-gray-600 dark:text-gray-300 mb-6">
                                You can control the widget programmatically using the <code className="text-indigo-600 dark:text-indigo-400 bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-sm font-mono">window.Offsprint</code> API. This is useful if you want to create your own custom trigger button.
                            </p>
                            <div className="bg-gray-900 rounded-xl p-6 overflow-x-auto shadow-lg">
                                <pre className="text-gray-100 text-sm font-mono">
                                    <code>{`// Open the widget
window.Offsprint?.open();

// Close the widget
window.Offsprint?.close();

// Identify a user dynamically (e.g., after login)
window.Offsprint?.identify("user_123", { plan: "enterprise" });`}</code>
                                </pre>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    )
}
