"use client"

import Link from 'next/link'
import { useState } from 'react'

const tiers = [
    {
        name: 'Hobby',
        id: 'tier-hobby',
        href: '/login',
        priceMonthly: '$0',
        description: 'Perfect for side projects and small experiments.',
        features: [
            '1 Project',
            '100 Feedbacks / month',
            'Basic Analytics',
            'Community Support',
        ],
        featured: false,
        cta: 'Start for free',
    },
    {
        name: 'Pro',
        id: 'tier-pro',
        href: '/login',
        priceMonthly: '$29',
        description: 'For growing teams and production applications.',
        features: [
            'Unlimited Projects',
            'Unlimited Feedbacks',
            'Advanced Analytics',
            'Priority Email Support',
            'Custom Branding',
            'Data Export',
            'Team Members',
        ],
        featured: true,
        cta: 'Get started',
    },
    {
        name: 'Enterprise',
        id: 'tier-enterprise',
        href: 'mailto:sales@offsprint.xyz',
        priceMonthly: 'Custom',
        description: 'For large organizations with specific needs.',
        features: [
            'Everything in Pro',
            'SSO / SAML',
            'Dedicated Success Manager',
            'SLA',
            'Custom Contracts',
            'On-premise Deployment',
        ],
        featured: false,
        cta: 'Contact Sales',
    },
]

const faqs = [
    {
        question: 'How does the free trial work?',
        answer: 'You can use the Hobby plan forever for free. If you need Pro features, you can upgrade at any time.',
    },
    {
        question: 'Can I change plans later?',
        answer: 'Yes, you can upgrade or downgrade your plan at any time. Upgrades take effect immediately. Downgrades will take effect at the end of your current billing cycle, so you will be charged for the current month but not for the next.',
    },
    {
        question: 'What happens if I exceed my feedback limit?',
        answer: 'On the Hobby plan, we will notify you when you approach the limit. You can continue to receive feedback for a short grace period, but you will need to upgrade to Pro to avoid interruption.',
    },
    {
        question: 'Do you offer discounts for open source?',
        answer: 'Yes! If you are building an open source project, contact us and we can offer you a significantly discounted price.',
    },
]

function classNames(...classes: string[]) {
    return classes.filter(Boolean).join(' ')
}

export default function PricingContent() {
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)

    const toggleFaq = (index: number) => {
        setOpenFaqIndex(openFaqIndex === index ? null : index)
    }

    return (
        <div className="bg-white dark:bg-gray-900 py-12 sm:py-16">
            <div className="mx-auto max-w-7xl px-6 lg:px-8">
                <div className="mx-auto max-w-4xl text-center">
                    <p className="mt-2 text-4xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-5xl">
                        Pricing that scales with you
                    </p>
                    <p className="mt-6 text-lg leading-8 text-gray-600 dark:text-gray-300">
                        Simple, transparent pricing. No hidden fees. Start for free and upgrade as you grow.
                    </p>
                </div>

                <div className="isolate mx-auto mt-16 grid max-w-md grid-cols-1 gap-y-8 sm:mt-20 lg:mx-0 lg:max-w-none lg:grid-cols-3 lg:gap-x-8">
                    {tiers.map((tier, tierIdx) => (
                        <div
                            key={tier.id}
                            className={classNames(
                                tier.featured ? 'bg-gray-900 ring-gray-900 dark:bg-gray-800 dark:ring-gray-700 shadow-2xl scale-105 z-10' : 'bg-white dark:bg-gray-800/50 ring-gray-200 dark:ring-gray-700',
                                'rounded-3xl p-8 ring-1 xl:p-10 transition-all duration-200 hover:shadow-xl'
                            )}
                        >
                            <div className="flex items-center justify-between gap-x-4">
                                <h3
                                    id={tier.id}
                                    className={classNames(
                                        tier.featured ? 'text-white' : 'text-gray-900 dark:text-white',
                                        'text-lg font-semibold leading-8'
                                    )}
                                >
                                    {tier.name}
                                </h3>
                                {tier.featured && (
                                    <span className="rounded-full bg-indigo-500 px-2.5 py-1 text-xs font-semibold leading-5 text-white">
                                        Most popular
                                    </span>
                                )}
                            </div>
                            <p className={classNames(
                                tier.featured ? 'text-gray-300' : 'text-gray-600 dark:text-gray-300',
                                'mt-4 text-sm leading-6'
                            )}>
                                {tier.description}
                            </p>
                            <p className="mt-6 flex items-baseline gap-x-1">
                                <span className={classNames(
                                    tier.featured ? 'text-white' : 'text-gray-900 dark:text-white',
                                    'text-4xl font-bold tracking-tight'
                                )}>
                                    {tier.priceMonthly}
                                </span>
                                {tier.priceMonthly !== 'Custom' && (
                                    <span className={classNames(
                                        tier.featured ? 'text-gray-300' : 'text-gray-600 dark:text-gray-400',
                                        'text-sm font-semibold leading-6'
                                    )}>
                                        /month
                                    </span>
                                )}
                            </p>
                            <Link
                                href={tier.href}
                                aria-describedby={tier.id}
                                className={classNames(
                                    tier.featured
                                        ? 'bg-indigo-500 text-white shadow-sm hover:bg-indigo-400 focus-visible:outline-indigo-500'
                                        : 'text-indigo-600 dark:text-indigo-400 ring-1 ring-inset ring-indigo-200 dark:ring-indigo-800 hover:ring-indigo-300 dark:hover:ring-indigo-700',
                                    'mt-6 block rounded-md px-3 py-2 text-center text-sm font-semibold leading-6 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2'
                                )}
                            >
                                {tier.cta}
                            </Link>
                            <ul
                                role="list"
                                className={classNames(
                                    tier.featured ? 'text-gray-300' : 'text-gray-600 dark:text-gray-300',
                                    'mt-8 space-y-3 text-sm leading-6'
                                )}
                            >
                                {tier.features.map((feature) => (
                                    <li key={feature} className="flex gap-x-3">
                                        <svg
                                            className={classNames(
                                                tier.featured ? 'text-indigo-400' : 'text-indigo-600 dark:text-indigo-400',
                                                'h-6 w-5 flex-none'
                                            )}
                                            viewBox="0 0 20 20"
                                            fill="currentColor"
                                            aria-hidden="true"
                                        >
                                            <path
                                                fillRule="evenodd"
                                                d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z"
                                                clipRule="evenodd"
                                            />
                                        </svg>
                                        {feature}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* FAQ Section */}
                <div className="mx-auto max-w-4xl divide-y divide-gray-900/10 dark:divide-gray-700/50 mt-24 sm:mt-32 lg:mt-40">
                    <h2 className="text-2xl font-bold leading-10 tracking-tight text-gray-900 dark:text-white">
                        Frequently asked questions
                    </h2>
                    <dl className="mt-10 space-y-6 divide-y divide-gray-900/10 dark:divide-gray-700/50">
                        {faqs.map((faq, index) => (
                            <div key={faq.question} className="pt-6">
                                <dt>
                                    <button
                                        onClick={() => toggleFaq(index)}
                                        className="flex w-full items-start justify-between text-left text-gray-900 dark:text-white"
                                    >
                                        <span className="text-base font-semibold leading-7">{faq.question}</span>
                                        <span className="ml-6 flex h-7 items-center">
                                            {openFaqIndex === index ? (
                                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M18 12H6" />
                                                </svg>
                                            ) : (
                                                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m6-6H6" />
                                                </svg>
                                            )}
                                        </span>
                                    </button>
                                </dt>
                                {openFaqIndex === index && (
                                    <dd className="mt-2 pr-12 animate-in fade-in slide-in-from-top-2 duration-200">
                                        <p className="text-base leading-7 text-gray-600 dark:text-gray-300">{faq.answer}</p>
                                    </dd>
                                )}
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </div>
    )
}
