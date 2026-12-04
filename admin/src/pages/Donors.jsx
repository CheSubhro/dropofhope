import { useCallback, useEffect, useState } from 'react'
import {
    Search,
    RefreshCw,
    Eye,
    Check,
    X,
    Trash2,
    ChevronLeft,
    ChevronRight,
    Users,
    AlertCircle,
    XCircle,
    Droplet,
    MapPin,
    Phone,
    CalendarDays,
} from 'lucide-react'
import api from '../services/api'

const bloodGroups = [
    'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-',
]

const statusStyles = {
    pending: 'bg-amber-50 text-amber-700',
    approved: 'bg-emerald-50 text-emerald-700',
    rejected: 'bg-red-50 text-red-700',
}

function formatDate(value) {
    if (!value) return '—'

    const date = new Date(value)

    return Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        })
}

function StatusBadge({ status }) {
    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-bold capitalize ${statusStyles[status] || 'bg-slate-100 text-slate-600'
                }`}
        >
            {status || 'Unknown'}
        </span>
    )
}

function DetailItem({ label, value }) {
    return (
        <div>
            <p className="text-xs font-medium text-slate-500">{label}</p>
            <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                {value || '—'}
            </p>
        </div>
    )
}

function DonorDetailsModal({ donor, onClose }) {
    if (!donor) return null

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose()
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="donor-details-title"
                className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            >
                <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-7">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                            Donor Profile
                        </p>
                        <h2
                            id="donor-details-title"
                            className="mt-1 text-xl font-bold text-slate-900"
                        >
                            {donor.fullName}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">{donor.donorId}</p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close donor details"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="space-y-7 p-5 sm:p-7">
                    <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2 text-sm font-bold text-brand-700">
                            <Droplet size={17} />
                            {donor.bloodGroup}
                        </span>
                        <StatusBadge status={donor.status} />
                    </div>

                    <div>
                        <h3 className="mb-4 text-sm font-bold text-slate-900">
                            Personal Information
                        </h3>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            <DetailItem label="Full Name" value={donor.fullName} />
                            <DetailItem label="Date of Birth" value={formatDate(donor.dob)} />
                            <DetailItem label="Gender" value={donor.gender} />
                            <DetailItem label="Weight" value={donor.weight ? `${donor.weight} kg` : '—'} />
                            <DetailItem label="Mobile" value={donor.mobile} />
                            <DetailItem label="WhatsApp" value={donor.whatsapp} />
                            <DetailItem label="Email" value={donor.email} />
                            <DetailItem label="Last Donation" value={formatDate(donor.lastDonation)} />
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-900">
                            <MapPin size={16} />
                            Address
                        </h3>
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            <DetailItem label="State" value={donor.state} />
                            <DetailItem label="District" value={donor.district} />
                            <DetailItem label="City" value={donor.city} />
                            <DetailItem label="PIN Code" value={donor.pin} />
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-4 text-sm font-bold text-slate-900">
                            Health Declaration
                        </h3>
                        <div className="grid gap-5 sm:grid-cols-3">
                            <DetailItem
                                label="Chronic Condition"
                                value={donor.health?.chronic ? 'Yes' : 'No'}
                            />
                            <DetailItem
                                label="Surgery / Tattoo"
                                value={donor.health?.surgeryTattoo ? 'Yes' : 'No'}
                            />
                            <DetailItem
                                label="Medication"
                                value={donor.health?.medication ? 'Yes' : 'No'}
                            />
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-4 text-sm font-bold text-slate-900">
                            Consent & Registration
                        </h3>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <DetailItem
                                label="Willing to Donate"
                                value={donor.consent?.willing ? 'Yes' : 'No'}
                            />
                            <DetailItem
                                label="Contact Consent"
                                value={donor.consent?.contactUse ? 'Yes' : 'No'}
                            />
                            <DetailItem
                                label="Privacy Consent"
                                value={donor.consent?.privacy ? 'Yes' : 'No'}
                            />
                            <DetailItem label="Registered On" value={formatDate(donor.createdAt)} />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default function Donors() {
    const [donors, setDonors] = useState([])
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    })

    const [filters, setFilters] = useState({
        search: '',
        bloodGroup: '',
        district: '',
        status: '',
    })

    const [draftFilters, setDraftFilters] = useState(filters)
    const [page, setPage] = useState(1)
    const [loading, setLoading] = useState(true)
    const [refreshing, setRefreshing] = useState(false)
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const [selectedDonor, setSelectedDonor] = useState(null)
    const [detailsLoading, setDetailsLoading] = useState(false)
    const [actionId, setActionId] = useState('')

    const loadDonors = useCallback(async (refresh = false) => {
        if (refresh) setRefreshing(true)
        else setLoading(true)

        setError('')

        try {
            const params = {
                page,
                limit: 10,
                sortBy: 'createdAt',
                sortOrder: 'desc',
            }

            if (filters.search.trim()) params.search = filters.search.trim()
            if (filters.bloodGroup) params.bloodGroup = filters.bloodGroup
            if (filters.district.trim()) params.district = filters.district.trim()
            if (filters.status) params.status = filters.status

            const response = await api.get('/admin/donors', { params })

            setDonors(response.data.donors || [])
            setPagination(response.data.pagination || {
                total: 0,
                page,
                limit: 10,
                totalPages: 0,
            })
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load donor records. Please try again.',
            )
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [page, filters])

    useEffect(() => {
        loadDonors()
    }, [loadDonors])

    const handleFilterSubmit = (event) => {
        event.preventDefault()
        setPage(1)
        setFilters({ ...draftFilters })
    }

    const handleReset = () => {
        const emptyFilters = {
            search: '',
            bloodGroup: '',
            district: '',
            status: '',
        }

        setDraftFilters(emptyFilters)
        setFilters(emptyFilters)
        setPage(1)
    }

    const openDetails = async (donorId) => {
        setDetailsLoading(true)
        setSelectedDonor(null)

        try {
            const response = await api.get(
                `/admin/donors/${encodeURIComponent(donorId)}`,
            )
            setSelectedDonor(response.data.donor)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load donor details.',
            )
        } finally {
            setDetailsLoading(false)
        }
    }

    const updateStatus = async (donorId, status) => {
        const actionText = status === 'approved' ? 'approve' : 'reject'

        if (
            !window.confirm(
                `Are you sure you want to ${actionText} this donor application?`,
            )
        ) {
            return
        }

        setActionId(donorId)
        setNotice('')
        setError('')

        try {
            await api.patch(
                `/admin/donors/${encodeURIComponent(donorId)}/status`,
                { status },
            )

            setNotice(`Donor ${donorId} has been ${status}.`)
            await loadDonors(true)
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update donor status.',
            )
        } finally {
            setActionId('')
        }
    }

    const deleteDonor = async (donorId) => {
        if (
            !window.confirm(
                `Permanently delete donor ${donorId}? This action cannot be undone.`,
            )
        ) {
            return
        }

        setActionId(donorId)
        setNotice('')
        setError('')

        try {
            await api.delete(
                `/admin/donors/${encodeURIComponent(donorId)}`,
            )

            setNotice(`Donor ${donorId} was deleted.`)

            if (donors.length === 1 && page > 1) {
                setPage((current) => current - 1)
            } else {
                await loadDonors(true)
            }

            if (selectedDonor?.donorId === donorId) {
                setSelectedDonor(null)
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete donor.',
            )
        } finally {
            setActionId('')
        }
    }

    const totalPages = pagination.totalPages || 0

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-semibold text-brand-600">MANAGEMENT</p>
                    <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                        Donor Management
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Review and manage registered blood donors.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => loadDonors(true)}
                    disabled={loading || refreshing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
                >
                    <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
                    {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
            </div>

            {error && (
                <div role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {notice && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                    <Check size={18} />
                    {notice}
                </div>
            )}

            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                    <Search size={18} className="text-slate-500" />
                    <h2 className="text-sm font-bold text-slate-800">
                        Search & Filter Donors
                    </h2>
                </div>

                <form onSubmit={handleFilterSubmit} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    <div className="xl:col-span-2">
                        <label htmlFor="donor-search" className="mb-2 block text-xs font-semibold text-slate-600">
                            Search
                        </label>
                        <input
                            id="donor-search"
                            value={draftFilters.search}
                            onChange={(event) =>
                                setDraftFilters((current) => ({
                                    ...current,
                                    search: event.target.value,
                                }))
                            }
                            placeholder="Donor ID, name or mobile..."
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-red-50"
                        />
                    </div>

                    <div>
                        <label htmlFor="donor-blood-group" className="mb-2 block text-xs font-semibold text-slate-600">
                            Blood Group
                        </label>
                        <select
                            id="donor-blood-group"
                            value={draftFilters.bloodGroup}
                            onChange={(event) =>
                                setDraftFilters((current) => ({
                                    ...current,
                                    bloodGroup: event.target.value,
                                }))
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-brand-500"
                        >
                            <option value="">All Blood Groups</option>
                            {bloodGroups.map((group) => (
                                <option key={group} value={group}>{group}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label htmlFor="donor-district" className="mb-2 block text-xs font-semibold text-slate-600">
                            District
                        </label>
                        <input
                            id="donor-district"
                            value={draftFilters.district}
                            onChange={(event) =>
                                setDraftFilters((current) => ({
                                    ...current,
                                    district: event.target.value,
                                }))
                            }
                            placeholder="Enter district"
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none focus:border-brand-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="donor-status" className="mb-2 block text-xs font-semibold text-slate-600">
                            Status
                        </label>
                        <select
                            id="donor-status"
                            value={draftFilters.status}
                            onChange={(event) =>
                                setDraftFilters((current) => ({
                                    ...current,
                                    status: event.target.value,
                                }))
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-brand-500"
                        >
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    <div className="flex flex-wrap items-end gap-2 sm:col-span-2 xl:col-span-5">
                        <button
                            type="submit"
                            className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-700"
                        >
                            Apply Filters
                        </button>
                        <button
                            type="button"
                            onClick={handleReset}
                            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            Reset
                        </button>
                    </div>
                </form>
            </section>

            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
                    <div className="flex items-center gap-2">
                        <Users size={19} className="text-brand-600" />
                        <h2 className="font-bold text-slate-900">Registered Donors</h2>
                    </div>
                    <p className="text-xs text-slate-500">
                        {Number(pagination.total || 0).toLocaleString('en-IN')} total records
                    </p>
                </div>

                {loading ? (
                    <div className="space-y-3 p-5">
                        {Array.from({ length: 5 }).map((_, index) => (
                            <div key={index} className="h-14 animate-pulse rounded-xl bg-slate-100" />
                        ))}
                    </div>
                ) : donors.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <Users size={35} className="mx-auto text-slate-300" />
                        <p className="mt-3 font-semibold text-slate-700">No donors found</p>
                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filter criteria.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[950px] text-left">
                                <thead className="bg-slate-50">
                                    <tr className="text-xs font-bold uppercase tracking-wide text-slate-500">
                                        <th className="px-5 py-4">Donor</th>
                                        <th className="px-5 py-4">Contact</th>
                                        <th className="px-5 py-4">Blood Group</th>
                                        <th className="px-5 py-4">Location</th>
                                        <th className="px-5 py-4">Registered</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {donors.map((donor) => (
                                        <tr key={donor.donorId} className="transition hover:bg-slate-50/70">
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-bold text-slate-900">{donor.fullName}</p>
                                                <p className="mt-1 text-xs text-slate-500">{donor.donorId}</p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-1.5 text-sm font-medium text-slate-700">
                                                    <Phone size={13} className="text-slate-400" />
                                                    {donor.mobile}
                                                </div>
                                                <p className="mt-1 text-xs text-slate-500">{donor.email || 'No email'}</p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-xs font-bold text-brand-700">
                                                    <Droplet size={13} />
                                                    {donor.bloodGroup}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm font-medium text-slate-700">{donor.district}</p>
                                                <p className="mt-1 text-xs text-slate-500">{donor.city}</p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                                                    <CalendarDays size={13} />
                                                    {formatDate(donor.createdAt)}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge status={donor.status} />
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        title="View details"
                                                        aria-label={`View ${donor.fullName}`}
                                                        onClick={() => openDetails(donor.donorId)}
                                                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                                                    >
                                                        <Eye size={17} />
                                                    </button>

                                                    {donor.status === 'pending' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                title="Approve donor"
                                                                aria-label={`Approve ${donor.fullName}`}
                                                                disabled={actionId === donor.donorId}
                                                                onClick={() => updateStatus(donor.donorId, 'approved')}
                                                                className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
                                                            >
                                                                <Check size={17} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                title="Reject donor"
                                                                aria-label={`Reject ${donor.fullName}`}
                                                                disabled={actionId === donor.donorId}
                                                                onClick={() => updateStatus(donor.donorId, 'rejected')}
                                                                className="rounded-lg p-2 text-amber-600 hover:bg-amber-50 disabled:opacity-50"
                                                            >
                                                                <XCircle size={17} />
                                                            </button>
                                                        </>
                                                    )}

                                                    <button
                                                        type="button"
                                                        title="Delete donor"
                                                        aria-label={`Delete ${donor.fullName}`}
                                                        disabled={actionId === donor.donorId}
                                                        onClick={() => deleteDonor(donor.donorId)}
                                                        className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                                                    >
                                                        <Trash2 size={17} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-slate-500">
                                Page {pagination.page || page} of {totalPages}
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    disabled={page <= 1 || loading}
                                    onClick={() => setPage((current) => current - 1)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={15} />
                                    Previous
                                </button>

                                <button
                                    type="button"
                                    disabled={page >= totalPages || loading || totalPages === 0}
                                    onClick={() => setPage((current) => current + 1)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                    <ChevronRight size={15} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </section>

            {detailsLoading && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/40">
                    <div className="rounded-xl bg-white px-6 py-4 text-sm font-semibold text-slate-700 shadow-xl">
                        Loading donor details...
                    </div>
                </div>
            )}

            {selectedDonor && (
                <DonorDetailsModal
                    donor={selectedDonor}
                    onClose={() => setSelectedDonor(null)}
                />
            )}
        </div>
    )
}