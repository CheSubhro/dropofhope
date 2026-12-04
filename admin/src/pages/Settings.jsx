
import { useCallback, useEffect, useState } from 'react'
import {
    UserRound,
    Mail,
    ShieldCheck,
    CalendarClock,
    LockKeyhole,
    Eye,
    EyeOff,
    KeyRound,
    CheckCircle2,
    AlertCircle,
    LoaderCircle,
    RefreshCw,
} from 'lucide-react'
import api from '../services/api'

const formatDate = (value) => {
    if (!value) return 'Not available'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) return 'Not available'

    return date.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    })
}

const getErrorMessage = (error) => {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        'Something went wrong. Please try again.'
    )
}

function ProfileInfo({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
            <div className="rounded-lg bg-slate-100 p-2.5 text-slate-600">
                <Icon size={19} />
            </div>

            <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {label}
                </p>
                <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value || 'Not available'}
                </p>
            </div>
        </div>
    )
}

function PasswordField({
    label,
    name,
    value,
    onChange,
    visible,
    onToggle,
    placeholder,
    autoComplete,
}) {
    return (
        <div>
            <label
                htmlFor={name}
                className="mb-2 block text-sm font-semibold text-slate-700"
            >
                {label}
            </label>

            <div className="relative">
                <input
                    id={name}
                    name={name}
                    type={visible ? 'text' : 'password'}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                />

                <button
                    type="button"
                    onClick={onToggle}
                    aria-label={visible ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                >
                    {visible ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
        </div>
    )
}

export default function Settings() {
    const [admin, setAdmin] = useState(null)
    const [profileLoading, setProfileLoading] = useState(true)
    const [profileError, setProfileError] = useState('')

    const [form, setForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    })

    const [visible, setVisible] = useState({
        currentPassword: false,
        newPassword: false,
        confirmPassword: false,
    })

    const [passwordLoading, setPasswordLoading] = useState(false)
    const [passwordError, setPasswordError] = useState('')
    const [passwordSuccess, setPasswordSuccess] = useState('')

    const loadProfile = useCallback(async () => {
        setProfileLoading(true)
        setProfileError('')

        try {
            const response = await api.get('/admin/auth/me')
            setAdmin(response.data?.admin || null)

            if (!response.data?.admin) {
                setProfileError('Admin profile information could not be loaded.')
            }
        } catch (error) {
            setProfileError(getErrorMessage(error))
        } finally {
            setProfileLoading(false)
        }
    }, [])

    useEffect(() => {
        loadProfile()
    }, [loadProfile])

    const handleInputChange = (event) => {
        const { name, value } = event.target

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }))

        setPasswordError('')
        setPasswordSuccess('')
    }

    const toggleVisibility = (field) => {
        setVisible((previous) => ({
            ...previous,
            [field]: !previous[field],
        }))
    }

    const handlePasswordSubmit = async (event) => {
        event.preventDefault()

        setPasswordError('')
        setPasswordSuccess('')

        const { currentPassword, newPassword, confirmPassword } = form

        if (!currentPassword || !newPassword || !confirmPassword) {
            setPasswordError('Please fill in all password fields.')
            return
        }

        if (newPassword.length < 12) {
            setPasswordError('New password must contain at least 12 characters.')
            return
        }

        if (newPassword !== confirmPassword) {
            setPasswordError('New password and confirm password do not match.')
            return
        }

        if (currentPassword === newPassword) {
            setPasswordError(
                'New password must be different from your current password.'
            )
            return
        }

        setPasswordLoading(true)

        try {
            const response = await api.patch('/admin/auth/change-password', {
                currentPassword,
                newPassword,
            })

            setPasswordSuccess(
                response.data?.message || 'Password changed successfully.'
            )

            setForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            })

            setVisible({
                currentPassword: false,
                newPassword: false,
                confirmPassword: false,
            })
        } catch (error) {
            setPasswordError(getErrorMessage(error))
        } finally {
            setPasswordLoading(false)
        }
    }

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6">
            {/* Page Header */}
            <div>
                <div className="flex items-center gap-2 text-sm font-medium text-slate-500">
                    <span>Admin</span>
                    <span>/</span>
                    <span className="text-indigo-600">Settings</span>
                </div>

                <div className="mt-3">
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                        Account Settings
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        View your admin profile and manage your account password.
                    </p>
                </div>
            </div>

            {/* Profile Section */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-5 sm:px-6">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                            <UserRound size={22} />
                        </div>

                        <div>
                            <h2 className="font-bold text-slate-900">Admin Profile</h2>
                            <p className="mt-0.5 text-xs text-slate-500">
                                Your account information
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={loadProfile}
                        disabled={profileLoading}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <RefreshCw
                            size={15}
                            className={profileLoading ? 'animate-spin' : ''}
                        />
                        Refresh
                    </button>
                </div>

                <div className="p-5 sm:p-6">
                    {profileLoading ? (
                        <div className="flex min-h-40 items-center justify-center gap-3 text-sm font-medium text-slate-500">
                            <LoaderCircle size={20} className="animate-spin" />
                            Loading admin profile...
                        </div>
                    ) : profileError ? (
                        <div className="flex flex-col items-center justify-center gap-3 rounded-xl bg-red-50 px-4 py-8 text-center">
                            <AlertCircle size={25} className="text-red-500" />
                            <p className="max-w-lg text-sm font-medium text-red-700">
                                {profileError}
                            </p>
                            <button
                                type="button"
                                onClick={loadProfile}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="mb-6 flex flex-col items-center gap-3 rounded-xl bg-slate-50 p-5 text-center sm:flex-row sm:text-left">
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-bold uppercase text-white shadow-sm">
                                    {admin?.name?.trim()?.charAt(0) || 'A'}
                                </div>

                                <div className="min-w-0">
                                    <h3 className="break-words text-lg font-bold text-slate-900">
                                        {admin?.name || 'Admin'}
                                    </h3>
                                    <p className="mt-1 break-all text-sm text-slate-500">
                                        {admin?.email || 'No email available'}
                                    </p>
                                    <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold text-indigo-700">
                                        <ShieldCheck size={14} />
                                        Super Admin
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <ProfileInfo
                                    icon={UserRound}
                                    label="Full Name"
                                    value={admin?.name}
                                />

                                <ProfileInfo
                                    icon={Mail}
                                    label="Email Address"
                                    value={admin?.email}
                                />

                                <ProfileInfo
                                    icon={ShieldCheck}
                                    label="Account Role"
                                    value={admin?.role || 'super_admin'}
                                />

                                <ProfileInfo
                                    icon={CalendarClock}
                                    label="Last Login"
                                    value={formatDate(admin?.lastLoginAt)}
                                />
                            </div>

                            <p className="mt-4 text-xs leading-5 text-slate-500">
                                Profile information is currently read-only. Account details
                                are loaded directly from the admin authentication API.
                            </p>
                        </>
                    )}
                </div>
            </section>

            {/* Change Password Section */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-5 sm:px-6">
                    <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                        <LockKeyhole size={22} />
                    </div>

                    <div>
                        <h2 className="font-bold text-slate-900">Change Password</h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Keep your admin account secure
                        </p>
                    </div>
                </div>

                <div className="p-5 sm:p-6">
                    <div className="mb-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                        <ShieldCheck size={20} className="mt-0.5 shrink-0 text-amber-600" />
                        <div>
                            <p className="text-sm font-bold text-amber-900">
                                Password security
                            </p>
                            <p className="mt-1 text-xs leading-5 text-amber-800">
                                Use a strong password with at least 12 characters. Never share
                                your admin password with anyone.
                            </p>
                        </div>
                    </div>

                    {passwordError && (
                        <div
                            role="alert"
                            className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                        >
                            <AlertCircle size={18} className="mt-0.5 shrink-0" />
                            <span>{passwordError}</span>
                        </div>
                    )}

                    {passwordSuccess && (
                        <div
                            role="status"
                            className="mb-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700"
                        >
                            <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                            <span>{passwordSuccess}</span>
                        </div>
                    )}

                    <form onSubmit={handlePasswordSubmit} className="max-w-2xl space-y-5">
                        <PasswordField
                            label="Current Password"
                            name="currentPassword"
                            value={form.currentPassword}
                            onChange={handleInputChange}
                            visible={visible.currentPassword}
                            onToggle={() => toggleVisibility('currentPassword')}
                            placeholder="Enter your current password"
                            autoComplete="current-password"
                        />

                        <PasswordField
                            label="New Password"
                            name="newPassword"
                            value={form.newPassword}
                            onChange={handleInputChange}
                            visible={visible.newPassword}
                            onToggle={() => toggleVisibility('newPassword')}
                            placeholder="Enter your new password"
                            autoComplete="new-password"
                        />

                        <p className="-mt-3 text-xs text-slate-500">
                            Minimum 12 characters. Must be different from your current
                            password.
                        </p>

                        <PasswordField
                            label="Confirm New Password"
                            name="confirmPassword"
                            value={form.confirmPassword}
                            onChange={handleInputChange}
                            visible={visible.confirmPassword}
                            onToggle={() => toggleVisibility('confirmPassword')}
                            placeholder="Enter your new password again"
                            autoComplete="new-password"
                        />

                        <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                            <button
                                type="submit"
                                disabled={passwordLoading}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {passwordLoading ? (
                                    <>
                                        <LoaderCircle size={17} className="animate-spin" />
                                        Updating Password...
                                    </>
                                ) : (
                                    <>
                                        <KeyRound size={17} />
                                        Update Password
                                    </>
                                )}
                            </button>

                            <button
                                type="button"
                                disabled={passwordLoading}
                                onClick={() => {
                                    setForm({
                                        currentPassword: '',
                                        newPassword: '',
                                        confirmPassword: '',
                                    })
                                    setPasswordError('')
                                    setPasswordSuccess('')
                                }}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                                Clear Fields
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </div>
    )
}
