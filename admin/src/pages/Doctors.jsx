
import { useCallback, useEffect, useState } from 'react'
import {
    Stethoscope,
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
    MapPin,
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
    approved: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
}

const formatDate = (date) => {
    if (!date) return '—'

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    })
}

const getErrorMessage = (error) =>
    error.response?.data?.message ||
    error.response?.data?.error ||
    'Something went wrong. Please try again.'

function Doctors() {
    const [doctors, setDoctors] = useState([])
    const [pagination, setPagination] = useState(initialPagination)

    const [search, setSearch] = useState('')
    const [specialty, setSpecialty] = useState('')
    const [district, setDistrict] = useState('')
    const [status, setStatus] = useState('')
    const [sortOrder, setSortOrder] = useState('desc')

    const [loading, setLoading] = useState(true)
    const [actionLoading, setActionLoading] = useState('')
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [selectedDoctor, setSelectedDoctor] = useState(null)
    const [detailsLoading, setDetailsLoading] = useState(false)

    const fetchDoctors = useCallback(async (page = 1) => {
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

            if (specialty) params.specialty = specialty
            if (district.trim()) params.district = district.trim()
            if (status) params.status = status

            const response = await api.get('/admin/doctors', { params })
            const data = response.data

            setDoctors(data.doctors || [])
            setPagination({
                total: data.pagination?.total ?? data.total ?? 0,
                page: data.pagination?.page ?? page,
                limit: data.pagination?.limit ?? pagination.limit,
                totalPages: data.pagination?.totalPages ?? 1,
            })
        } catch (err) {
            setError(getErrorMessage(err))
            setDoctors([])
        } finally {
            setLoading(false)
        }
    }, [pagination.limit, search, specialty, district, status, sortOrder])

    useEffect(() => {
        fetchDoctors(1)
    }, [fetchDoctors])

    const showMessage = (message) => {
        setSuccess(message)
        window.setTimeout(() => setSuccess(''), 3000)
    }

    const handleStatusChange = async (doctor, nextStatus) => {
        const action = nextStatus === 'approved' ? 'approve' : 'reject'

        if (!window.confirm(`Are you sure you want to ${action} this doctor application?`)) {
            return
        }

        try {
            setActionLoading(doctor.applicationId)
            setError('')

            await api.patch(
                `/admin/doctors/${doctor.applicationId}/status`,
                { status: nextStatus },
            )

            showMessage(`Doctor application ${action}d successfully.`)
            await fetchDoctors(pagination.page)

            if (selectedDoctor?.applicationId === doctor.applicationId) {
                setSelectedDoctor((current) =>
                    current ? { ...current, status: nextStatus } : null,
                )
            }
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setActionLoading('')
        }
    }

    const handleDelete = async (doctor) => {
        if (
            !window.confirm(
                `Delete the application of Dr. ${doctor.fullName}? This action cannot be undone.`,
            )
        ) {
            return
        }

        try {
            setActionLoading(doctor.applicationId)
            setError('')

            await api.delete(`/admin/doctors/${doctor.applicationId}`)

            showMessage('Doctor application deleted successfully.')
            setSelectedDoctor(null)

            const nextPage =
                doctors.length === 1 && pagination.page > 1
                    ? pagination.page - 1
                    : pagination.page

            await fetchDoctors(nextPage)
        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setActionLoading('')
        }
    }

    const handleViewDetails = async (doctor) => {
        try {
            setDetailsLoading(true)
            setSelectedDoctor(doctor)

            const response = await api.get(
                `/admin/doctors/${doctor.applicationId}`,
            )

            const data = response.data
            setSelectedDoctor(data.doctor || data)
        } catch (err) {
            setError(getErrorMessage(err))
            setSelectedDoctor(null)
        } finally {
            setDetailsLoading(false)
        }
    }

    const clearFilters = () => {
        setSearch('')
        setSpecialty('')
        setDistrict('')
        setStatus('')
        setSortOrder('desc')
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
                        <Stethoscope className="h-6 w-6 text-red-600" />
                        <h1 className="text-2xl font-bold text-slate-900">
                            Doctor Management
                        </h1>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                        Review and manage doctor directory applications.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => fetchDoctors(pagination.page)}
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
                        label: 'Total Applications',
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
                        value: doctors.length,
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

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="relative xl:col-span-2">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search name, ID, registration no. or mobile..."
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                        />
                    </div>

                    <input
                        type="text"
                        value={specialty}
                        onChange={(event) => setSpecialty(event.target.value)}
                        placeholder="Filter by specialty"
                        className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-red-400"
                    />

                    <input
                        type="text"
                        value={district}
                        onChange={(event) => setDistrict(event.target.value)}
                        placeholder="Filter by district"
                        className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-red-400"
                    />

                    <select
                        value={status}
                        onChange={(event) => setStatus(event.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-400"
                    >
                        <option value="">All Statuses</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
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

            {/* Doctors Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <h2 className="font-bold text-slate-800">Doctor Applications</h2>
                    <span className="text-xs text-slate-500">
                        {pagination.total} application(s)
                    </span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1050px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-5 py-4">Doctor</th>
                                <th className="px-5 py-4">Application ID</th>
                                <th className="px-5 py-4">Registration No.</th>
                                <th className="px-5 py-4">Specialty</th>
                                <th className="px-5 py-4">District</th>
                                <th className="px-5 py-4">Applied On</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="8" className="px-5 py-12 text-center text-slate-500">
                                        Loading doctor applications...
                                    </td>
                                </tr>
                            ) : doctors.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className="px-5 py-12 text-center text-slate-500">
                                        No doctor applications found.
                                    </td>
                                </tr>
                            ) : (
                                doctors.map((doctor) => (
                                    <tr
                                        key={doctor.applicationId}
                                        className="transition hover:bg-slate-50"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-semibold text-slate-800">
                                                Dr. {doctor.fullName}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-500">
                                                {doctor.qualification || '—'}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4 font-medium text-slate-600">
                                            {doctor.applicationId}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {doctor.registrationNumber || '—'}
                                        </td>

                                        <td className="px-5 py-4 text-slate-700">
                                            {doctor.specialty || '—'}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {doctor.district || '—'}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {formatDate(doctor.createdAt)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[doctor.status] || 'bg-slate-100 text-slate-600'
                                                    }`}
                                            >
                                                {doctor.status || 'pending'}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    type="button"
                                                    title="View details"
                                                    onClick={() => handleViewDetails(doctor)}
                                                    className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </button>

                                                {doctor.status === 'pending' && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            title="Approve"
                                                            disabled={actionLoading === doctor.applicationId}
                                                            onClick={() => handleStatusChange(doctor, 'approved')}
                                                            className="rounded-lg p-2 text-green-600 transition hover:bg-green-50 disabled:opacity-40"
                                                        >
                                                            <CheckCircle className="h-4 w-4" />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            title="Reject"
                                                            disabled={actionLoading === doctor.applicationId}
                                                            onClick={() => handleStatusChange(doctor, 'rejected')}
                                                            className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50 disabled:opacity-40"
                                                        >
                                                            <XCircle className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                )}

                                                <button
                                                    type="button"
                                                    title="Delete"
                                                    disabled={actionLoading === doctor.applicationId}
                                                    onClick={() => handleDelete(doctor)}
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
                            onClick={() => fetchDoctors(pagination.page - 1)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={loading || pagination.page >= pagination.totalPages}
                            onClick={() => fetchDoctors(pagination.page + 1)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Doctor Details Modal */}
            {selectedDoctor && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedDoctor(null)
                        }
                    }}
                >
                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-4">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Doctor Details
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    {selectedDoctor.applicationId}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedDoctor(null)}
                                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-6 p-6">
                            {detailsLoading ? (
                                <p className="py-8 text-center text-slate-500">
                                    Loading doctor details...
                                </p>
                            ) : (
                                <>
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <h3 className="text-xl font-bold text-slate-900">
                                                Dr. {selectedDoctor.fullName}
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                {selectedDoctor.qualification || 'Qualification not provided'}
                                            </p>
                                        </div>

                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyles[selectedDoctor.status] || 'bg-slate-100 text-slate-600'
                                                }`}
                                        >
                                            {selectedDoctor.status || 'pending'}
                                        </span>
                                    </div>

                                    <div>
                                        <h4 className="mb-3 text-sm font-bold text-slate-800">
                                            Professional Information
                                        </h4>
                                        <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-3">
                                            <DetailItem label="Application ID" value={selectedDoctor.applicationId} />
                                            <DetailItem label="Registration Number" value={selectedDoctor.registrationNumber} />
                                            <DetailItem label="Qualification" value={selectedDoctor.qualification} />
                                            <DetailItem label="Specialty" value={selectedDoctor.specialty} />
                                            <DetailItem label="Hospital / Clinic" value={selectedDoctor.hospital} />
                                            <DetailItem label="Application Date" value={formatDate(selectedDoctor.createdAt)} />
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="mb-3 text-sm font-bold text-slate-800">
                                            Contact Information
                                        </h4>
                                        <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                                            <div className="flex items-start gap-2">
                                                <Phone className="mt-0.5 h-4 w-4 text-slate-400" />
                                                <DetailItem label="Mobile" value={selectedDoctor.mobile} />
                                            </div>

                                            <div className="flex items-start gap-2">
                                                <Mail className="mt-0.5 h-4 w-4 text-slate-400" />
                                                <DetailItem label="Email" value={selectedDoctor.email} />
                                            </div>

                                            <div className="flex items-start gap-2">
                                                <MapPin className="mt-0.5 h-4 w-4 text-slate-400" />
                                                <DetailItem
                                                    label="Location"
                                                    value={[selectedDoctor.district, selectedDoctor.state]
                                                        .filter(Boolean)
                                                        .join(', ')}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
                                        <p>
                                            Privacy consent:{' '}
                                            <span className="font-semibold">
                                                {selectedDoctor.privacyConsent ? 'Yes' : 'No'}
                                            </span>
                                        </p>
                                    </div>

                                    {selectedDoctor.status === 'pending' && (
                                        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">
                                            <button
                                                type="button"
                                                disabled={actionLoading === selectedDoctor.applicationId}
                                                onClick={() => handleStatusChange(selectedDoctor, 'rejected')}
                                                className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                                            >
                                                Reject Application
                                            </button>

                                            <button
                                                type="button"
                                                disabled={actionLoading === selectedDoctor.applicationId}
                                                onClick={() => handleStatusChange(selectedDoctor, 'approved')}
                                                className="rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                                            >
                                                Approve Application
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

export default Doctors
