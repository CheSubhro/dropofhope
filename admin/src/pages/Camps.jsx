
import { useCallback, useEffect, useState } from 'react'
import {
    Search,
    RefreshCw,
    Eye,
    Trash2,
    X,
    ChevronLeft,
    ChevronRight,
    Filter,
    CalendarDays,
    MapPin,
    Phone,
    User,
    Building2,
    Users,
    Clock,
    AlertTriangle,
    CheckCircle2,
} from 'lucide-react'
import api from '../services/api'

const STATUS_OPTIONS = ['pending', 'approved', 'rejected']

const statusStyles = {
    pending: 'bg-amber-50 text-amber-700 ring-amber-200',
    approved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    rejected: 'bg-red-50 text-red-700 ring-red-200',
}

function formatDate(value) {
    if (!value) return '—'
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

function formatTime(value) {
    if (!value) return '—'

    const [hours, minutes] = value.split(':')
    if (hours === undefined || minutes === undefined) return value

    const date = new Date()
    date.setHours(Number(hours), Number(minutes), 0, 0)

    return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
    })
}

function StatusBadge({ status }) {
    const value = String(status || 'pending').toLowerCase()

    return (
        <span
            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusStyles[value] || statusStyles.pending
                }`}
        >
            {value}
        </span>
    )
}

function InfoItem({ icon: Icon, label, value }) {
    return (
        <div className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm">
                <Icon size={17} />
            </div>
            <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value || '—'}
                </p>
            </div>
        </div>
    )
}

function CampDetailsModal({ camp, onClose, onStatusChange, updating }) {
    if (!camp) return null

    const location = [
        camp.venue,
        camp.city,
        camp.district,
        camp.state,
        camp.pin,
    ]
        .filter(Boolean)
        .join(', ')

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-5">
            <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#E80E0E]">
                            Camp Application Details
                        </p>
                        <h2 className="mt-1 text-xl font-bold text-slate-900">
                            {camp.campName || 'Blood Camp'}
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Application ID: {camp.applicationId}
                        </p>
                        <div className="mt-2">
                            <StatusBadge status={camp.status} />
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close details"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                        <X size={21} />
                    </button>
                </div>

                <div className="overflow-y-auto p-5 sm:p-6">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoItem icon={Building2} label="Organization" value={camp.orgName} />
                        <InfoItem icon={Building2} label="Organization Type" value={camp.orgType} />
                        <InfoItem icon={User} label="Contact Person" value={camp.contactName} />
                        <InfoItem icon={Phone} label="Mobile" value={camp.mobile} />
                        <InfoItem icon={Phone} label="WhatsApp" value={camp.whatsapp} />
                        <InfoItem icon={User} label="Email" value={camp.email} />
                        <InfoItem icon={CalendarDays} label="Camp Date" value={formatDate(camp.date)} />
                        <InfoItem icon={Clock} label="Start Time" value={formatTime(camp.startTime)} />
                        <InfoItem icon={Clock} label="End Time" value={formatTime(camp.endTime)} />
                        <InfoItem icon={Users} label="Expected Donors" value={camp.expectedDonors} />
                        <InfoItem icon={MapPin} label="Venue / Location" value={location} />
                        <InfoItem icon={CalendarDays} label="Applied At" value={formatDate(camp.createdAt)} />
                    </div>

                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-slate-100 p-4">
                            <h3 className="text-sm font-bold text-slate-900">Camp Facilities</h3>
                            {Array.isArray(camp.facilities) && camp.facilities.length > 0 ? (
                                <ul className="mt-3 space-y-2">
                                    {camp.facilities.map((facility, index) => (
                                        <li key={`${facility}-${index}`} className="flex gap-2 text-sm text-slate-700">
                                            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />
                                            {facility}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-3 text-sm text-slate-500">No facilities listed.</p>
                            )}

                            <div className="mt-4 border-t border-slate-100 pt-3">
                                <p className="text-xs font-medium text-slate-500">Additional Notes</p>
                                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
                                    {camp.notes || 'No additional notes.'}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-100 p-4">
                            <h3 className="text-sm font-bold text-slate-900">Declarations & Consent</h3>
                            <div className="mt-3 space-y-3 text-sm">
                                {[
                                    ['Declaration Accepted', camp.declaration],
                                    ['Privacy Consent', camp.privacyConsent],
                                ].map(([label, accepted]) => (
                                    <div key={label} className="flex items-center justify-between gap-3">
                                        <span className="text-slate-600">{label}</span>
                                        <span className={`font-semibold ${accepted ? 'text-emerald-600' : 'text-red-600'}`}>
                                            {accepted ? 'Yes' : 'No'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-slate-100 p-4">
                        <h3 className="text-sm font-bold text-slate-900">Update Application Status</h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Review the application before approving or rejecting it.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {STATUS_OPTIONS.map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    disabled={updating || camp.status === status}
                                    onClick={() => onStatusChange(camp.applicationId, status)}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition disabled:cursor-not-allowed disabled:opacity-40 ${camp.status === status
                                            ? 'bg-slate-900 text-white'
                                            : 'border border-slate-200 text-slate-600 hover:border-[#E80E0E] hover:text-[#E80E0E]'
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="flex justify-end border-t border-slate-100 px-5 py-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function Camps() {
    const [camps, setCamps] = useState([])
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 1,
    })

    const [search, setSearch] = useState('')
    const [district, setDistrict] = useState('')
    const [status, setStatus] = useState('')
    const [page, setPage] = useState(1)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedCamp, setSelectedCamp] = useState(null)
    const [updating, setUpdating] = useState(false)
    const [deletingId, setDeletingId] = useState('')

    const fetchCamps = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get('/admin/camps', {
                params: {
                    page,
                    limit: 10,
                    search: search.trim() || undefined,
                    district: district.trim() || undefined,
                    status: status || undefined,
                    sortBy: 'createdAt',
                    sortOrder: 'desc',
                },
            })

            const data = response.data
            setCamps(data.camps || [])
            setPagination(
                data.pagination || {
                    total: data.camps?.length || 0,
                    page,
                    limit: 10,
                    totalPages: 1,
                },
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load camp applications. Please try again.',
            )
            setCamps([])
        } finally {
            setLoading(false)
        }
    }, [page, search, district, status])

    useEffect(() => {
        fetchCamps()
    }, [fetchCamps])

    const handleViewDetails = async (applicationId) => {
        try {
            const response = await api.get(
                `/admin/camps/${encodeURIComponent(applicationId)}`,
            )
            setSelectedCamp(response.data.camp || response.data)
        } catch (err) {
            window.alert(
                err.response?.data?.message || 'Unable to load camp details.',
            )
        }
    }

    const handleStatusChange = async (applicationId, nextStatus) => {
        try {
            setUpdating(true)

            await api.patch(
                `/admin/camps/${encodeURIComponent(applicationId)}/status`,
                { status: nextStatus },
            )

            await fetchCamps()

            setSelectedCamp((current) =>
                current?.applicationId === applicationId
                    ? { ...current, status: nextStatus }
                    : current,
            )
        } catch (err) {
            window.alert(
                err.response?.data?.message || 'Unable to update application status.',
            )
        } finally {
            setUpdating(false)
        }
    }

    const handleDelete = async (camp) => {
        const confirmed = window.confirm(
            `Permanently delete camp application ${camp.applicationId}? This action cannot be undone.`,
        )

        if (!confirmed) return

        try {
            setDeletingId(camp.applicationId)

            await api.delete(
                `/admin/camps/${encodeURIComponent(camp.applicationId)}`,
            )

            if (selectedCamp?.applicationId === camp.applicationId) {
                setSelectedCamp(null)
            }

            await fetchCamps()
        } catch (err) {
            window.alert(
                err.response?.data?.message || 'Unable to delete this application.',
            )
        } finally {
            setDeletingId('')
        }
    }

    const resetFilters = () => {
        setSearch('')
        setDistrict('')
        setStatus('')
        setPage(1)
    }

    const hasFilters = Boolean(search || district || status)

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-medium text-slate-500">Management</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                        Camp Management
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Review blood camp applications and manage their approval status.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchCamps}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                    Refresh
                </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">Total Applications</span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#E80E0E]">
                            <CalendarDays size={20} />
                        </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold text-slate-900">{pagination.total}</p>
                    <p className="mt-1 text-xs text-slate-500">Matching current filters</p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">Pending on This Page</span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                            <Clock size={20} />
                        </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {camps.filter((camp) => camp.status === 'pending').length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Awaiting review</p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">Approved on This Page</span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <CheckCircle2 size={20} />
                        </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {camps.filter((camp) => camp.status === 'approved').length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Approved applications</p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">Expected Donors on This Page</span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Users size={20} />
                        </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {camps.reduce((total, camp) => total + (Number(camp.expectedDonors) || 0), 0)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Combined expected attendance</p>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                    <Filter size={17} className="text-[#E80E0E]" />
                    <h2 className="text-sm font-bold text-slate-900">Search & Filters</h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => {
                                setSearch(event.target.value)
                                setPage(1)
                            }}
                            placeholder="Search ID, camp, organization, contact..."
                            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#E80E0E] focus:ring-2 focus:ring-red-100"
                        />
                    </div>

                    <input
                        type="text"
                        value={district}
                        onChange={(event) => {
                            setDistrict(event.target.value)
                            setPage(1)
                        }}
                        placeholder="Filter by district"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#E80E0E] focus:ring-2 focus:ring-red-100"
                    />

                    <select
                        value={status}
                        onChange={(event) => {
                            setStatus(event.target.value)
                            setPage(1)
                        }}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#E80E0E] focus:ring-2 focus:ring-red-100"
                    >
                        <option value="">All Statuses</option>
                        {STATUS_OPTIONS.map((item) => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>
                </div>

                {hasFilters && (
                    <div className="mt-3 flex justify-end">
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="text-sm font-semibold text-[#E80E0E] hover:underline"
                        >
                            Clear all filters
                        </button>
                    </div>
                )}
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
                <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="font-bold text-slate-900">Camp Applications</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            {pagination.total} application(s) found
                        </p>
                    </div>
                    <span className="text-xs font-medium text-slate-500">
                        Page {pagination.page || page} of {pagination.totalPages || 1}
                    </span>
                </div>

                {error && (
                    <div className="m-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                        <AlertTriangle size={18} className="mt-0.5 shrink-0" />
                        <div className="flex-1">{error}</div>
                        <button type="button" onClick={fetchCamps} className="font-semibold underline">
                            Retry
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="space-y-3 p-5">
                        {[1, 2, 3, 4, 5].map((item) => (
                            <div key={item} className="h-16 animate-pulse rounded-xl bg-slate-100" />
                        ))}
                    </div>
                ) : camps.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <CalendarDays size={25} />
                        </div>
                        <h3 className="mt-4 font-bold text-slate-800">No camp applications found</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            Try changing your search or filter criteria.
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[1050px] text-left">
                                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                                    <tr>
                                        <th className="px-5 py-3 font-semibold">Camp / Organization</th>
                                        <th className="px-5 py-3 font-semibold">Contact</th>
                                        <th className="px-5 py-3 font-semibold">Date & Venue</th>
                                        <th className="px-5 py-3 font-semibold">Expected Donors</th>
                                        <th className="px-5 py-3 font-semibold">Status</th>
                                        <th className="px-5 py-3 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {camps.map((camp) => (
                                        <tr key={camp.applicationId} className="transition hover:bg-slate-50/70">
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-bold text-slate-900">{camp.campName}</p>
                                                <p className="mt-1 text-xs text-slate-500">{camp.applicationId}</p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {camp.orgName} · {camp.orgType}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm font-semibold text-slate-800">{camp.contactName}</p>
                                                <p className="mt-1 text-xs text-slate-500">{camp.mobile}</p>
                                                <p className="mt-1 text-xs text-slate-500">{camp.email}</p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="text-sm font-semibold text-slate-800">
                                                    {formatDate(camp.date)}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {formatTime(camp.startTime)} – {formatTime(camp.endTime)}
                                                </p>
                                                <p className="mt-1 max-w-[220px] truncate text-xs text-slate-500">
                                                    {[camp.city, camp.district].filter(Boolean).join(', ')}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                                                {camp.expectedDonors ?? '—'}
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge status={camp.status} />
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewDetails(camp.applicationId)}
                                                        title="View details"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                                    >
                                                        <Eye size={16} />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(camp)}
                                                        disabled={deletingId === camp.applicationId}
                                                        title="Delete application"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                                                    >
                                                        <Trash2
                                                            size={16}
                                                            className={deletingId === camp.applicationId ? 'animate-pulse' : ''}
                                                        />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
                            <p className="text-xs text-slate-500">
                                Showing {camps.length} of {pagination.total} applications
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                                    disabled={page <= 1 || loading}
                                    aria-label="Previous page"
                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronLeft size={17} />
                                </button>

                                <span className="min-w-20 text-center text-sm font-semibold text-slate-700">
                                    {pagination.page || page} / {pagination.totalPages || 1}
                                </span>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.min(pagination.totalPages || 1, current + 1),
                                        )
                                    }
                                    disabled={page >= (pagination.totalPages || 1) || loading}
                                    aria-label="Next page"
                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {selectedCamp && (
                <CampDetailsModal
                    camp={selectedCamp}
                    onClose={() => setSelectedCamp(null)}
                    onStatusChange={handleStatusChange}
                    updating={updating}
                />
            )}
        </div>
    )
}
