
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    UserRound,
    Mail,
    ShieldCheck,
    CalendarDays,
    LockKeyhole,
    Eye,
    EyeOff,
    LoaderCircle,
    Save,
    AlertCircle,
    CheckCircle2,
} from 'lucide-react'
import api from '../services/api'

function Profile() {
    const navigate = useNavigate()

    const [admin, setAdmin] = useState(null)
    const [loading, setLoading] = useState(true)
    const [changingPassword, setChangingPassword] = useState(false)

    const [form, setForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    })

    const [showPasswords, setShowPasswords] = useState({
        current: false,
        new: false,
        confirm: false,
    })

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        fetchProfile()
    }, [])

    const fetchProfile = async () => {
        try {
            setLoading(true)

            const response = await api.get('/admin/auth/me')
            setAdmin(response.data.admin)
        } catch (err) {
            if (err.response?.status === 401) {
                sessionStorage.removeItem('adminToken')
                navigate('/login', { replace: true })
                return
            }

            setError(
                err.response?.data?.message || 'Failed to load admin profile.'
            )
        } finally {
            setLoading(false)
        }
    }

    const handleChange = (e) => {
        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const togglePassword = (field) => {
        setShowPasswords((prev) => ({
            ...prev,
            [field]: !prev[field],
        }))
    }

    const handlePasswordChange = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (!form.currentPassword || !form.newPassword || !form.confirmPassword) {
            setError('Please fill in all password fields.')
            return
        }

        if (form.newPassword.length < 12) {
            setError('New password must be at least 12 characters long.')
            return
        }

        if (form.newPassword !== form.confirmPassword) {
            setError('New password and confirm password do not match.')
            return
        }

        if (form.currentPassword === form.newPassword) {
            setError('New password must be different from the current password.')
            return
        }

        try {
            setChangingPassword(true)

            const response = await api.patch('/admin/auth/change-password', {
                currentPassword: form.currentPassword,
                newPassword: form.newPassword,
            })

            setSuccess(
                response.data.message ||
                'Password changed successfully. Please login again.'
            )

            setForm({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            })

            // The backend requires the admin to login again after changing password.
            sessionStorage.removeItem('adminToken')

            setTimeout(() => {
                navigate('/login', { replace: true })
            }, 1800)
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to change password.'
            )
        } finally {
            setChangingPassword(false)
        }
    }

    const formatDate = (date) => {
        if (!date) return 'Not available'

        const parsedDate = new Date(date)

        if (Number.isNaN(parsedDate.getTime())) return 'Not available'

        return parsedDate.toLocaleString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        })
    }

    const PasswordField = ({ label, name, placeholder, field }) => (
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
                    type={showPasswords[field] ? 'text' : 'password'}
                    value={form[name]}
                    onChange={handleChange}
                    placeholder={placeholder}
                    autoComplete="new-password"
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-red-500 focus:ring-4 focus:ring-red-100"
                />

                <button
                    type="button"
                    onClick={() => togglePassword(field)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    aria-label={showPasswords[field] ? 'Hide password' : 'Show password'}
                >
                    {showPasswords[field] ? (
                        <EyeOff size={18} />
                    ) : (
                        <Eye size={18} />
                    )}
                </button>
            </div>
        </div>
    )

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
                    <LoaderCircle size={22} className="animate-spin text-red-600" />
                    Loading profile...
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <p className="text-sm font-semibold text-red-600">Account Management</p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
                    Profile & Security
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    View your admin information and manage your account password.
                </p>
            </div>

            {/* Error Message */}
            {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Success Message */}
            {success && (
                <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
                    <span>{success} Redirecting to login...</span>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
                {/* Admin Profile */}
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-1">
                    <div className="border-b border-slate-100 px-6 py-5">
                        <h2 className="font-bold text-slate-900">Admin Profile</h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Your registered admin account information.
                        </p>
                    </div>

                    <div className="p-6">
                        <div className="flex flex-col items-center border-b border-slate-100 pb-6 text-center">
                            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                                <UserRound size={36} />
                            </div>

                            <h3 className="mt-4 text-lg font-bold text-slate-900">
                                {admin?.name || 'Administrator'}
                            </h3>

                            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                                <ShieldCheck size={14} />
                                {admin?.role || 'Super Admin'}
                            </span>
                        </div>

                        <div className="space-y-5 pt-6">
                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                                    <UserRound size={17} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-400">Full Name</p>
                                    <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                                        {admin?.name || 'Not available'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                                    <Mail size={17} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-400">Email Address</p>
                                    <p className="mt-1 break-all text-sm font-semibold text-slate-800">
                                        {admin?.email || 'Not available'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                                    <ShieldCheck size={17} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-400">Account Role</p>
                                    <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                                        {admin?.role || 'Super Admin'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-slate-100 p-2 text-slate-500">
                                    <CalendarDays size={17} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-slate-400">Last Login</p>
                                    <p className="mt-1 text-sm font-semibold text-slate-800">
                                        {formatDate(admin?.lastLoginAt)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Change Password */}
                <section className="rounded-2xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
                    <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
                        <div className="rounded-xl bg-red-50 p-2.5 text-red-600">
                            <LockKeyhole size={21} />
                        </div>

                        <div>
                            <h2 className="font-bold text-slate-900">Change Password</h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Update your password to keep your admin account secure.
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handlePasswordChange} className="space-y-5 p-6">
                        <PasswordField
                            label="Current Password"
                            name="currentPassword"
                            placeholder="Enter your current password"
                            field="current"
                        />

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <PasswordField
                                label="New Password"
                                name="newPassword"
                                placeholder="Minimum 12 characters"
                                field="new"
                            />

                            <PasswordField
                                label="Confirm New Password"
                                name="confirmPassword"
                                placeholder="Re-enter new password"
                                field="confirm"
                            />
                        </div>

                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <p className="text-sm font-semibold text-amber-800">
                                Password Requirements
                            </p>
                            <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-amber-700">
                                <li>Use at least 12 characters.</li>
                                <li>Choose a password different from your current password.</li>
                                <li>Keep your password private and do not share it.</li>
                            </ul>
                        </div>

                        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                            <button
                                type="button"
                                onClick={() => {
                                    setForm({
                                        currentPassword: '',
                                        newPassword: '',
                                        confirmPassword: '',
                                    })
                                    setError('')
                                    setSuccess('')
                                }}
                                disabled={changingPassword}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Clear Fields
                            </button>

                            <button
                                type="submit"
                                disabled={changingPassword || !!success}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {changingPassword ? (
                                    <>
                                        <LoaderCircle size={17} className="animate-spin" />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <Save size={17} />
                                        Update Password
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </section>
            </div>
        </div>
    )
}

export default Profile
