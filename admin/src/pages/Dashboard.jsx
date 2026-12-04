
import { useCallback, useEffect, useState } from 'react'
import {
    Users,
    Droplets,
    Tent,
    UserRound,
    Stethoscope,
    HandCoins,
    RefreshCw,
    AlertCircle,
    Clock3,
    CheckCircle2,
} from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

function formatNumber(value) {
    return Number(value || 0).toLocaleString('en-IN')
}

function formatCurrency(value) {
    return Number(value || 0).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    })
}

function StatCard({ title, value, pending, icon: Icon, description }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold text-slate-500">{title}</p>
                    <h3 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
                        {formatNumber(value)}
                    </h3>
                </div>

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-brand-600">
                    <Icon size={23} />
                </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                <span className="text-xs text-slate-500">{description}</span>
                {pending !== undefined && (
                    <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                        {formatNumber(pending)} Pending
                    </span>
                )}
            </div>
        </div>
    )
}

function AmountCard({ title, amount, icon: Icon, description }) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                    <Icon size={21} />
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-500">{title}</p>
                    <h3 className="mt-1 text-xl font-bold text-slate-900">
                        {formatCurrency(amount)}
                    </h3>
                </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">{description}</p>
        </div>
    )
}

export default function Dashboard() {
    const { admin } = useAuth()

    const [dashboard, setDashboard] = useState(null)
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState('')

    const fetchDashboard = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true)
        } else {
            setLoading(true)
        }

        setError('')

        try {
            const response = await api.get('/admin/dashboard/overview')
            setDashboard(response.data.dashboard)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load dashboard data. Please try again.',
            )
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [])

    useEffect(() => {
        fetchDashboard()
    }, [fetchDashboard])

    const statCards = dashboard
        ? [
            {
                title: 'Total Donors',
                value: dashboard.donors?.total,
                pending: dashboard.donors?.pending,
                icon: Users,
                description: 'Registered blood donors',
            },
            {
                title: 'Blood Requests',
                value: dashboard.bloodRequests?.total,
                pending: dashboard.bloodRequests?.pending,
                icon: Droplets,
                description: 'Patient blood requests',
            },
            {
                title: 'Blood Camps',
                value: dashboard.camps?.total,
                pending: dashboard.camps?.pending,
                icon: Tent,
                description: 'Camp applications',
            },
            {
                title: 'Members',
                value: dashboard.members?.total,
                pending: dashboard.members?.pending,
                icon: UserRound,
                description: 'Membership applications',
            },
            {
                title: 'Doctors',
                value: dashboard.doctors?.total,
                pending: dashboard.doctors?.pending,
                icon: Stethoscope,
                description: 'Registered doctors',
            },
            {
                title: 'Donations',
                value: dashboard.donations?.total,
                pending: dashboard.donations?.pending,
                icon: HandCoins,
                description: 'Donation confirmations',
            },
        ]
        : []

    return (
        <div className="space-y-7">
            {/* Page Heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-semibold text-brand-600">
                        OVERVIEW
                    </p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                        Dashboard
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Welcome back, {admin?.name || 'Administrator'}. Here is your platform overview.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => fetchDashboard(true)}
                    disabled={loading || refreshing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw
                        size={16}
                        className={refreshing ? 'animate-spin' : ''}
                    />
                    {refreshing ? 'Refreshing...' : 'Refresh Data'}
                </button>
            </div>

            {/* Error Message */}
            {error && (
                <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    <div className="flex items-center gap-2">
                        <AlertCircle size={19} />
                        {error}
                    </div>

                    <button
                        type="button"
                        onClick={() => fetchDashboard(true)}
                        className="font-bold underline"
                    >
                        Try Again
                    </button>
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white"
                        />
                    ))}
                </div>
            )}

            {/* Statistics */}
            {!loading && dashboard && (
                <>
                    <section>
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-base font-bold text-slate-800">
                                Platform Statistics
                            </h2>
                            <span className="text-xs text-slate-400">
                                Live database counts
                            </span>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {statCards.map((card) => (
                                <StatCard key={card.title} {...card} />
                            ))}
                        </div>
                    </section>

                    {/* Donation Summary */}
                    <section>
                        <div className="mb-4">
                            <h2 className="text-base font-bold text-slate-800">
                                Donation Summary
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Amounts based on donation confirmation records
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            <AmountCard
                                title="Verified Donation Amount"
                                amount={dashboard.donations?.verifiedAmount}
                                icon={CheckCircle2}
                                description="Total amount recorded as verified"
                            />

                            <AmountCard
                                title="Pending Donation Amount"
                                amount={dashboard.donations?.pendingAmount}
                                icon={Clock3}
                                description="Amount awaiting admin verification"
                            />
                        </div>
                    </section>

                    <p className="text-right text-xs text-slate-400">
                        Last updated:{' '}
                        {dashboard.generatedAt
                            ? new Date(dashboard.generatedAt).toLocaleString('en-IN')
                            : 'Not available'}
                    </p>
                </>
            )}

            {!loading && !dashboard && !error && (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                    <p className="font-semibold text-slate-800">
                        No dashboard data available
                    </p>
                    <button
                        type="button"
                        onClick={() => fetchDashboard(true)}
                        className="mt-3 text-sm font-semibold text-brand-600 hover:underline"
                    >
                        Reload Dashboard
                    </button>
                </div>
            )}
        </div>
    )
}
