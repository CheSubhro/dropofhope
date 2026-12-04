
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
    Droplet,
    Clock,
    AlertTriangle,
    CalendarDays,
    MapPin,
    Phone,
    User,
    Building2,
    CheckCircle2,
    XCircle,
    ClipboardList,
} from 'lucide-react'
import api from '../services/api'

const STATUS_OPTIONS = [
    'pending',
    'verified',
    'fulfilled',
    'rejected',
    'cancelled',
]

const BLOOD_GROUPS = [
    'A+',
    'A-',
    'B+',
    'B-',
    'AB+',
    'AB-',
    'O+',
    'O-',
]

const statusStyles = {
    pending: 'bg-amber-50 text-amber-700 ring-amber-200',
    verified: 'bg-blue-50 text-blue-700 ring-blue-200',
    fulfilled: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
    rejected: 'bg-red-50 text-red-700 ring-red-200',
    cancelled: 'bg-slate-100 text-slate-600 ring-slate-200',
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

function formatDateTime(value) {
    if (!value) return '—'

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return '—'

    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

function StatusBadge({ status }) {
    const normalizedStatus = String(status || 'pending').toLowerCase()

    return (
        <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${statusStyles[normalizedStatus] || statusStyles.pending
                }`}
        >
            {normalizedStatus}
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

function BloodRequestDetailsModal({
    request,
    onClose,
    onStatusChange,
    updating,
}) {
    if (!request) return null

    const location = [
        request.city,
        request.district,
        request.state,
        request.wardNumber ? `Ward ${request.wardNumber}` : '',
    ]
        .filter(Boolean)
        .join(', ')

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-5">
            <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
                <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-[#E80E0E]">
                            Blood Request Details
                        </p>
                        <h2 className="mt-1 text-xl font-bold text-slate-900">
                            {request.requestId || 'Request'}
                        </h2>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                            <StatusBadge status={request.status} />
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-semibold ${request.urgency === 'immediate'
                                        ? 'bg-red-50 text-red-700'
                                        : 'bg-indigo-50 text-indigo-700'
                                    }`}
                            >
                                {request.urgency === 'immediate'
                                    ? 'Immediate'
                                    : 'Scheduled'}
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                        aria-label="Close details"
                    >
                        <X size={21} />
                    </button>
                </div>

                <div className="overflow-y-auto p-5 sm:p-6">
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <InfoItem icon={User} label="Patient Name" value={request.patientName} />
                        <InfoItem icon={Droplet} label="Blood Group" value={request.bloodGroup} />
                        <InfoItem icon={ClipboardList} label="Units Required" value={request.units} />
                        <InfoItem icon={User} label="Age / Gender" value={`${request.age ?? '—'} / ${request.gender || '—'}`} />
                        <InfoItem icon={AlertTriangle} label="Blood Type" value={request.bloodType} />
                        <InfoItem icon={CalendarDays} label="Required Date" value={formatDate(request.requiredDate)} />
                        <InfoItem icon={Building2} label="Hospital" value={request.hospitalName} />
                        <InfoItem icon={MapPin} label="Location" value={location} />
                        <InfoItem icon={Phone} label="Contact Mobile" value={request.mobile} />
                        <InfoItem icon={User} label="Contact Person" value={request.contactName} />
                        <InfoItem icon={User} label="Relation" value={request.relation} />
                        <InfoItem icon={Phone} label="WhatsApp" value={request.whatsapp} />
                        <InfoItem icon={User} label="Doctor Name" value={request.doctorName} />
                        <InfoItem icon={CalendarDays} label="Submitted At" value={formatDateTime(request.createdAt)} />
                    </div>

                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                        <div className="rounded-xl border border-slate-100 p-4">
                            <h3 className="text-sm font-bold text-slate-900">Request Information</h3>
                            <div className="mt-3 space-y-3 text-sm">
                                <div>
                                    <p className="text-xs font-medium text-slate-500">Reason</p>
                                    <p className="mt-1 whitespace-pre-wrap text-slate-700">
                                        {request.reason || 'Not provided'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-slate-500">Additional Information</p>
                                    <p className="mt-1 whitespace-pre-wrap text-slate-700">
                                        {request.additionalInfo || 'Not provided'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-100 p-4">
                            <h3 className="text-sm font-bold text-slate-900">Consent Information</h3>
                            <div className="mt-3 space-y-3 text-sm">
                                {[
                                    ['Information Confirmed', request.consent?.informationConfirmed],
                                    ['Donor Contact Consent', request.consent?.donorContactConsent],
                                    ['Privacy Consent', request.consent?.privacyConsent],
                                ].map(([label, accepted]) => (
                                    <div key={label} className="flex items-center justify-between gap-3">
                                        <span className="text-slate-600">{label}</span>
                                        <span
                                            className={`font-semibold ${accepted ? 'text-emerald-600' : 'text-red-600'
                                                }`}
                                        >
                                            {accepted ? 'Yes' : 'No'}
                                        </span>
                                    </div>
                                ))}
                                <div className="border-t border-slate-100 pt-3">
                                    <p className="text-xs font-medium text-slate-500">Consent Given At</p>
                                    <p className="mt-1 font-medium text-slate-700">
                                        {formatDateTime(request.consent?.givenAt)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-slate-100 p-4">
                        <h3 className="text-sm font-bold text-slate-900">Update Request Status</h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Choose the current processing status for this blood request.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                            {STATUS_OPTIONS.map((status) => (
                                <button
                                    key={status}
                                    type="button"
                                    disabled={updating || request.status === status}
                                    onClick={() => onStatusChange(request.requestId, status)}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold capitalize transition disabled:cursor-not-allowed disabled:opacity-40 ${request.status === status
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
                        className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    )
}

export default function BloodRequests() {
    const [requests, setRequests] = useState([])
    const [pagination, setPagination] = useState({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 1,
    })

    const [search, setSearch] = useState('')
    const [bloodGroup, setBloodGroup] = useState('')
    const [district, setDistrict] = useState('')
    const [status, setStatus] = useState('')
    const [urgency, setUrgency] = useState('')
    const [page, setPage] = useState(1)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectedRequest, setSelectedRequest] = useState(null)
    const [updating, setUpdating] = useState(false)
    const [deletingId, setDeletingId] = useState('')

    const fetchRequests = useCallback(async () => {
        try {
            setLoading(true)
            setError('')

            const response = await api.get('/admin/requests', {
                params: {
                    page,
                    limit: 10,
                    search: search.trim() || undefined,
                    bloodGroup: bloodGroup || undefined,
                    district: district.trim() || undefined,
                    status: status || undefined,
                    urgency: urgency || undefined,
                    sortBy: 'createdAt',
                    sortOrder: 'desc',
                },
            })

            const data = response.data
            setRequests(data.requests || [])
            setPagination(
                data.pagination || {
                    total: data.requests?.length || 0,
                    page,
                    limit: 10,
                    totalPages: 1,
                },
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load blood requests. Please try again.',
            )
            setRequests([])
        } finally {
            setLoading(false)
        }
    }, [page, search, bloodGroup, district, status, urgency])

    useEffect(() => {
        fetchRequests()
    }, [fetchRequests])

    const handleFilterChange = (setter) => (value) => {
        setter(value)
        setPage(1)
    }

    const handleViewDetails = async (requestId) => {
        try {
            const response = await api.get(
                `/admin/requests/${encodeURIComponent(requestId)}`,
            )
            setSelectedRequest(response.data.request || response.data)
        } catch (err) {
            window.alert(
                err.response?.data?.message || 'Unable to load request details.',
            )
        }
    }

    const handleStatusChange = async (requestId, nextStatus) => {
        try {
            setUpdating(true)

            await api.patch(
                `/admin/requests/${encodeURIComponent(requestId)}/status`,
                { status: nextStatus },
            )

            await fetchRequests()

            if (selectedRequest?.requestId === requestId) {
                setSelectedRequest((current) =>
                    current ? { ...current, status: nextStatus } : current,
                )
            }
        } catch (err) {
            window.alert(
                err.response?.data?.message || 'Unable to update request status.',
            )
        } finally {
            setUpdating(false)
        }
    }

    const handleDelete = async (request) => {
        const confirmed = window.confirm(
            `Are you sure you want to permanently delete request ${request.requestId}? This action cannot be undone.`,
        )

        if (!confirmed) return

        try {
            setDeletingId(request.requestId)

            await api.delete(
                `/admin/requests/${encodeURIComponent(request.requestId)}`,
            )

            if (selectedRequest?.requestId === request.requestId) {
                setSelectedRequest(null)
            }

            await fetchRequests()
        } catch (err) {
            window.alert(
                err.response?.data?.message || 'Unable to delete this request.',
            )
        } finally {
            setDeletingId('')
        }
    }

    const resetFilters = () => {
        setSearch('')
        setBloodGroup('')
        setDistrict('')
        setStatus('')
        setUrgency('')
        setPage(1)
    }

    const hasFilters = Boolean(
        search || bloodGroup || district || status || urgency,
    )

    return (
        <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm font-medium text-slate-500">Management</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                        Blood Requests
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Review patient requests and manage their processing status.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchRequests}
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
                        <span className="text-sm font-medium text-slate-500">Total Requests</span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#E80E0E]">
                            <ClipboardList size={20} />
                        </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {pagination.total}
                    </p>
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
                        {requests.filter((item) => item.status === 'pending').length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Awaiting admin review</p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">Immediate on This Page</span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                            <AlertTriangle size={20} />
                        </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {requests.filter((item) => item.urgency === 'immediate').length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Urgent blood requirements</p>
                </div>

                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-500">Verified on This Page</span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <CheckCircle2 size={20} />
                        </span>
                    </div>
                    <p className="mt-3 text-3xl font-bold text-slate-900">
                        {requests.filter((item) => item.status === 'verified').length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Verified requests</p>
                </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                    <Filter size={17} className="text-[#E80E0E]" />
                    <h2 className="text-sm font-bold text-slate-900">Search & Filters</h2>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    <div className="relative xl:col-span-2">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => handleFilterChange(setSearch)(event.target.value)}
                            placeholder="Search ID, patient, mobile, hospital..."
                            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#E80E0E] focus:ring-2 focus:ring-red-100"
                        />
                    </div>

                    <select
                        value={bloodGroup}
                        onChange={(event) => handleFilterChange(setBloodGroup)(event.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#E80E0E] focus:ring-2 focus:ring-red-100"
                    >
                        <option value="">All Blood Groups</option>
                        {BLOOD_GROUPS.map((group) => (
                            <option key={group} value={group}>{group}</option>
                        ))}
                    </select>

                    <select
                        value={status}
                        onChange={(event) => handleFilterChange(setStatus)(event.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#E80E0E] focus:ring-2 focus:ring-red-100"
                    >
                        <option value="">All Statuses</option>
                        {STATUS_OPTIONS.map((item) => (
                            <option key={item} value={item}>{item}</option>
                        ))}
                    </select>

                    <select
                        value={urgency}
                        onChange={(event) => handleFilterChange(setUrgency)(event.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#E80E0E] focus:ring-2 focus:ring-red-100"
                    >
                        <option value="">All Urgency</option>
                        <option value="immediate">Immediate</option>
                        <option value="scheduled">Scheduled</option>
                    </select>

                    <input
                        type="text"
                        value={district}
                        onChange={(event) => handleFilterChange(setDistrict)(event.target.value)}
                        placeholder="Filter by district"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#E80E0E] focus:ring-2 focus:ring-red-100"
                    />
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
                        <h2 className="font-bold text-slate-900">Blood Request List</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            {pagination.total} request(s) found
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
                        <button
                            type="button"
                            onClick={fetchRequests}
                            className="font-semibold underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {loading ? (
                    <div className="space-y-3 p-5">
                        {[1, 2, 3, 4, 5].map((item) => (
                            <div
                                key={item}
                                className="h-16 animate-pulse rounded-xl bg-slate-100"
                            />
                        ))}
                    </div>
                ) : requests.length === 0 ? (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                            <Droplet size={25} />
                        </div>
                        <h3 className="mt-4 font-bold text-slate-800">No blood requests found</h3>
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
                                        <th className="px-5 py-3 font-semibold">Request / Patient</th>
                                        <th className="px-5 py-3 font-semibold">Blood Needed</th>
                                        <th className="px-5 py-3 font-semibold">Hospital / District</th>
                                        <th className="px-5 py-3 font-semibold">Urgency</th>
                                        <th className="px-5 py-3 font-semibold">Required Date</th>
                                        <th className="px-5 py-3 font-semibold">Status</th>
                                        <th className="px-5 py-3 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {requests.map((request) => (
                                        <tr key={request.requestId} className="transition hover:bg-slate-50/70">
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-bold text-slate-900">
                                                    {request.patientName}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {request.requestId}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {request.mobile}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-2.5 py-1.5 text-sm font-bold text-[#E80E0E]">
                                                    <Droplet size={14} />
                                                    {request.bloodGroup || '—'}
                                                </span>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {request.units} unit(s) · {request.bloodType || '—'}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <p className="max-w-[210px] truncate text-sm font-semibold text-slate-800">
                                                    {request.hospitalName || '—'}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {[request.city, request.district].filter(Boolean).join(', ') || '—'}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${request.urgency === 'immediate'
                                                            ? 'bg-red-50 text-red-700'
                                                            : 'bg-indigo-50 text-indigo-700'
                                                        }`}
                                                >
                                                    {request.urgency === 'immediate' ? (
                                                        <AlertTriangle size={13} />
                                                    ) : (
                                                        <CalendarDays size={13} />
                                                    )}
                                                    {request.urgency || '—'}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-sm text-slate-600">
                                                {formatDate(request.requiredDate)}
                                            </td>

                                            <td className="px-5 py-4">
                                                <StatusBadge status={request.status} />
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewDetails(request.requestId)}
                                                        title="View details"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(request)}
                                                        disabled={deletingId === request.requestId}
                                                        title="Delete request"
                                                        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                                                    >
                                                        <Trash2
                                                            size={16}
                                                            className={
                                                                deletingId === request.requestId ? 'animate-pulse' : ''
                                                            }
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
                                Showing {requests.length} of {pagination.total} requests
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                                    disabled={page <= 1 || loading}
                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Previous page"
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
                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    aria-label="Next page"
                                >
                                    <ChevronRight size={17} />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </div>

            {selectedRequest && (
                <BloodRequestDetailsModal
                    request={selectedRequest}
                    onClose={() => setSelectedRequest(null)}
                    onStatusChange={handleStatusChange}
                    updating={updating}
                />
            )}
        </div>
    )
}
