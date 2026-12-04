
import { useCallback, useEffect, useState } from 'react'
import {
    Wallet,
    Search,
    Eye,
    CheckCircle,
    XCircle,
    Trash2,
    ChevronLeft,
    ChevronRight,
    X,
    RefreshCw,
    Filter,
    Phone,
    Mail,
    Copy,
    CalendarDays,
} from 'lucide-react'
import api from '../services/api'

const initialPagination = {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
}

const statusStyles = {
    pending: 'bg-amber-100 text-amber-700',
    verified: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
}

const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

const formatAmount = (amount) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
    }).format(Number(amount) || 0)

const getErrorMessage = (error) =>
    error.response?.data?.message ||
    error.response?.data?.error ||
    'Something went wrong. Please try again.'

function Donations() {
    const [donations, setDonations] = useState([])
    const [pagination, setPagination] = useState(initialPagination)

    const [search, setSearch] = useState('')
    const [status, setStatus] = useState('')
    const [sortOrder, setSortOrder] = useState('desc')

    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [selectedDonation, setSelectedDonation] = useState(null)
    const [detailsLoading, setDetailsLoading] = useState(false)

    const fetchDonations = useCallback(async (page = 1) => {
        try {
            setLoading(true)
            setError('')

            const params = {
                page,
                limit: pagination.limit,
                search: search.trim(),
                sortBy: 'createdAt',
                sortOrder,
            }

            if (status) {
                params.status = status
            }

            const response = await api.get('/admin/donations', { params })
            const data = response.data

            setDonations(data.donations || [])
            setPagination({
                total: data.pagination?.total ?? 0,
                page: data.pagination?.page ?? page,
                limit: data.pagination?.limit ?? pagination.limit,
                totalPages: data.pagination?.totalPages ?? 1,
            })
        } catch (err) {
            setError(getErrorMessage(err))
            setDonations([])
        } finally {
            setLoading(false)
        }
    }, [pagination.limit, search, status, sortOrder])

    useEffect(() => {
        fetchDonations(1)
    }, [fetchDonations])

    const showMessage = (message) => {
        setSuccess(message)
        window.setTimeout(() => setSuccess(''), 3000)
    }

    const handleStatusChange = async (donation, nextStatus) => {
        const action = nextStatus === 'verified' ? 'verify' : 'reject'

        const confirmationMessage =
            nextStatus === 'verified'
                ? `Have you independently verified the payment using the UTR/reference number ${donation.utr}?`
                : `Are you sure you want to reject this donation confirmation?`

        if (!window.confirm(confirmationMessage)) {
            return
        }

        try {
            setActionLoading(donation.confirmationId)
            setError('')

            await api.patch(
                `/admin/donations/${donation.confirmationId}/status`,
                { status: nextStatus },
            )

            showMessage(`Donation confirmation ${action}d successfully.`)
            await fetchDonations(pagination.page)

            if (selectedDonation?.confirmationId === donation.confirmationId) {
                setSelectedDonation((current) =>
                    current
                        ? {
                            ...current,
                            status: nextStatus,
                            verifiedAt:
                                nextStatus === 'verified' ? new Date().toISOString() : null,
                        }
                        : null,
                )
            }
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setActionLoading('')
        }
    }

    const handleDelete = async (donation) => {
        if (
            !window.confirm(
                `Delete donation confirmation ${donation.confirmationId}? This action cannot be undone.`,
            )
        ) {
            return
        }

        try {
            setActionLoading(donation.confirmationId)
            setError('')

            await api.delete(`/admin/donations/${donation.confirmationId}`)

            showMessage('Donation confirmation deleted successfully.')
            setSelectedDonation(null)

            const nextPage =
                donations.length === 1 && pagination.page > 1
                    ? pagination.page - 1
                    : pagination.page

            await fetchDonations(nextPage)
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setActionLoading('')
        }
    }

    const handleViewDetails = async (donation) => {
        try {
            setDetailsLoading(true)
            setSelectedDonation(donation)

            const response = await api.get(
                `/admin/donations/${donation.confirmationId}`,
            )

            const data = response.data
            setSelectedDonation(data.donation || data)
        } catch (err) {
            setError(getErrorMessage(err))
            setSelectedDonation(null)
        } finally {
            setDetailsLoading(false)
        }
    }

    const clearFilters = () => {
        setSearch('')
        setStatus('')
        setSortOrder('desc')
    }

    const copyText = async (value) => {
        try {
            await navigator.clipboard.writeText(value)
            showMessage('Copied to clipboard.')
        } catch {
            setError('Unable to copy. Please copy the value manually.')
        }
    }

    const DetailItem = ({ label, value }) => (
        <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {label}
            </p>
            <p className="mt-1 break-words text-sm font-medium text-slate-800">
                {value || '—'}
            </p>
        </div>
    )

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="flex items-center gap-2">
                        <Wallet className="h-6 w-6 text-red-600" />
                        <h1 className="text-2xl font-bold text-slate-900">
                            Donation Management
                        </h1>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                        Review donation confirmations and verify payment references.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => fetchDonations(pagination.page)}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            {/* Alerts */}
            {error && (
                <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <span>{error}</span>
                    <button type="button" onClick={() => setError('')}>
                        <X className="h-4 w-4" />
                    </button>
                </div>
            )}

            {success && (
                <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            {/* Summary */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {[
                    {
                        label: 'Total Confirmations',
                        value: pagination.total,
                        style: 'bg-blue-50 text-blue-700',
                    },
                    {
                        label: 'Current Page',
                        value: `${pagination.page} / ${pagination.totalPages}`,
                        style: 'bg-violet-50 text-violet-700',
                    },
                    {
                        label: 'Showing',
                        value: donations.length,
                        style: 'bg-emerald-50 text-emerald-700',
                    },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <p className="text-sm font-medium text-slate-500">{item.label}</p>
                        <p className={`mt-2 inline-flex rounded-lg px-3 py-1 text-xl font-bold ${item.style}`}>
                            {item.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Filters */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Filter className="h-4 w-4" />
                    Search & Filters
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search confirmation ID, name, mobile, UTR or email..."
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
                    >
                        <option value="">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="verified">Verified</option>
                        <option value="rejected">Rejected</option>
                    </select>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2 text-sm text-slate-600">
                        Sort by date:
                        <select
                            value={sortOrder}
                            onChange={(event) => setSortOrder(event.target.value)}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
                        >
                            <option value="desc">Newest first</option>
                            <option value="asc">Oldest first</option>
                        </select>
                    </label>

                    <button
                        type="button"
                        onClick={clearFilters}
                        className="text-sm font-semibold text-red-600 hover:text-red-700"
                    >
                        Clear filters
                    </button>
                </div>
            </div>

            {/* Donations Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <h2 className="font-bold text-slate-800">Donation Confirmations</h2>
                    <span className="text-xs text-slate-500">
                        {pagination.total} confirmation(s)
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-5 py-4">Donor</th>
                                <th className="px-5 py-4">Confirmation ID</th>
                                <th className="px-5 py-4">Amount</th>
                                <th className="px-5 py-4">UTR / Reference</th>
                                <th className="px-5 py-4">Mobile</th>
                                <th className="px-5 py-4">Submitted On</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="px-5 py-12 text-center text-slate-500">
                                        Loading donation confirmations...
                                    </td>
                                </tr>
                            ) : donations.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="px-5 py-12 text-center text-slate-500">
                                        No donation confirmations found.
                                    </td>
                                </tr>
                            ) : (
                                donations.map((donation) => (
                                    <tr
                                        key={donation.confirmationId}
                                        className="transition hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-slate-800">
                                                {donation.name}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {donation.email || '—'}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 font-medium text-slate-600">
                                            {donation.confirmationId}
                                        </td>

                                        <td className="px-5 py-4 font-semibold text-slate-800">
                                            {formatAmount(donation.amount)}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-slate-600">
                                            {donation.utr}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {donation.mobile}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {formatDate(donation.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[donation.status] || 'bg-slate-100 text-slate-600'
                                                    }`}
                                            >
                                                {donation.status || 'pending'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    title="View details"
                                                    onClick={() => handleViewDetails(donation)}
                                                    className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </button>

                                                {donation.status === 'pending' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            title="Verify payment"
                                                            disabled={actionLoading === donation.confirmationId}
                                                            onClick={() => handleStatusChange(donation, 'verified')}
                                                            className="rounded-lg p-2 text-green-600 transition hover:bg-green-50 disabled:opacity-40"
                                                        >
                                                            <CheckCircle className="h-4 w-4" />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            title="Reject confirmation"
                                                            disabled={actionLoading === donation.confirmationId}
                                                            onClick={() => handleStatusChange(donation, 'rejected')}
                                                            className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50 disabled:opacity-40"
                                                        >
                                                            <XCircle className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                )}

                                                <button
                                                    type="button"
                                                    title="Delete"
                                                    disabled={actionLoading === donation.confirmationId}
                                                    onClick={() => handleDelete(donation)}
                                                    className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-slate-500">
                        Page {pagination.page} of {pagination.totalPages}
                        <span className="ml-2">({pagination.total} total)</span>
                    </p>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={loading || pagination.page <= 1}
                            onClick={() => fetchDonations(pagination.page - 1)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={loading || pagination.page >= pagination.totalPages}
                            onClick={() => fetchDonations(pagination.page + 1)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Donation Details Modal */}
            {selectedDonation && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedDonation(null)
                        }
                    }}
                >
                    <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Donation Confirmation Details
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    {selectedDonation.confirmationId}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedDonation(null)}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-6 p-6">
                            {detailsLoading ? (
                                <p className="py-8 text-center text-slate-500">
                                    Loading donation details...
                                </p>
                            ) : (
                                <>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900">
                                                {selectedDonation.name}
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                Submitted {formatDate(selectedDonation.createdAt)}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[selectedDonation.status] || 'bg-slate-100 text-slate-600'
                                                }`}
                                        >
                                            {selectedDonation.status || 'pending'}
                                        </span>
                                    </div>

                                    <div className="rounded-xl bg-slate-50 p-5">
                                        <p className="text-sm font-medium text-slate-500">
                                            Submitted Donation Amount
                                        </p>
                                        <p className="mt-2 text-3xl font-bold text-slate-900">
                                            {formatAmount(selectedDonation.amount)}
                                        </p>
                                    </div>

                                    <div>
                                        <h4 className="mb-3 text-sm font-bold text-slate-800">
                                            Donor Information
                                        </h4>
                                        <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                                            <DetailItem label="Name" value={selectedDonation.name} />
                                            <DetailItem label="Mobile" value={selectedDonation.mobile} />
                                            <DetailItem label="Email" value={selectedDonation.email} />
                                            <DetailItem label="Confirmation ID" value={selectedDonation.confirmationId} />
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="mb-3 text-sm font-bold text-slate-800">
                                            Payment Reference Information
                                        </h4>
                                        <div className="rounded-xl border border-slate-200 p-4">
                                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                                UTR / Transaction Reference
                                            </p>
                                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                                <p className="break-all text-base font-bold text-slate-900">
                                                    {selectedDonation.utr}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => copyText(selectedDonation.utr)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                                >
                                                    <Copy className="h-3.5 w-3.5" />
                                                    Copy UTR
                                                </button>
                                            </div>
                                            <p className="mt-3 text-xs leading-5 text-amber-700">
                                                Verify this reference against the official bank or payment
                                                account statement before approving the confirmation.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                                        <div className="flex items-start gap-2">
                                            <CalendarDays className="mt-0.5 h-4 w-4 text-slate-400" />
                                            <DetailItem
                                                label="Submitted At"
                                                value={formatDate(selectedDonation.createdAt)}
                                            />
                                        </div>
                                        <div className="flex items-start gap-2">
                                            <CheckCircle className="mt-0.5 h-4 w-4 text-slate-400" />
                                            <DetailItem
                                                label="Verified At"
                                                value={formatDate(selectedDonation.verifiedAt)}
                                            />
                                        </div>
                                    </div>

                                    {selectedDonation.status === 'pending' && (
                                        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                                            <button
                                                type="button"
                                                disabled={actionLoading === selectedDonation.confirmationId}
                                                onClick={() => handleStatusChange(selectedDonation, 'rejected')}
                                                className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                Reject Confirmation
                                            </button>

                                            <button
                                                type="button"
                                                disabled={actionLoading === selectedDonation.confirmationId}
                                                onClick={() => handleStatusChange(selectedDonation, 'verified')}
                                                className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                            >
                                                Verify Payment
                                            </button>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default Donations
