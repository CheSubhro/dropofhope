
import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
    Droplet,
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    ShieldCheck,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Login() {
    const navigate = useNavigate()
    const { login, isAuthenticated, loading } = useAuth()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState('')
    const [submitting, setSubmitting] = useState(false)

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-brand-500" />
            </div>
        )
    }

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setSubmitting(true)

        try {
            await login(email.trim(), password)
            navigate('/dashboard', { replace: true })
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                'Unable to login. Please try again.',
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
            <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-200/60 md:grid-cols-2">

                {/* Branding Section */}
                <section className="relative hidden flex-col justify-between overflow-hidden bg-brand-600 p-10 text-white md:flex">
                    <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
                    <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-white/10" />

                    <div className="relative z-10">
                        <div className="mb-8 flex items-center gap-3">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-600">
                                <Droplet size={28} fill="currentColor" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold">DropOfHope</h1>
                                <p className="text-xs text-red-100">Admin Portal</p>
                            </div>
                        </div>

                        <h2 className="max-w-sm text-4xl font-bold leading-tight">
                            Every drop makes a difference.
                        </h2>

                        <p className="mt-5 max-w-sm text-sm leading-7 text-red-100">
                            Manage donors, blood requests, donation camps and volunteers
                            from one secure administration platform.
                        </p>
                    </div>

                    <div className="relative z-10 flex items-center gap-3 rounded-2xl border border-white/20 bg-white/10 p-4">
                        <ShieldCheck size={30} />
                        <div>
                            <p className="text-sm font-semibold">Secure Admin Access</p>
                            <p className="text-xs text-red-100">
                                Authorized personnel only
                            </p>
                        </div>
                    </div>
                </section>

                {/* Login Form */}
                <section className="flex items-center justify-center p-6 sm:p-10 md:p-12">
                    <div className="w-full max-w-md">
                        <div className="mb-8 md:hidden">
                            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
                                <Droplet size={28} fill="currentColor" />
                            </div>
                            <h1 className="text-2xl font-bold text-slate-900">
                                DropOfHope
                            </h1>
                            <p className="text-sm text-slate-500">Admin Portal</p>
                        </div>

                        <div className="mb-8">
                            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-brand-600">
                                Welcome Back
                            </p>
                            <h2 className="text-3xl font-bold text-slate-900">
                                Admin Login
                            </h2>
                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Sign in with your administrator credentials to continue.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-semibold text-slate-800"
                                >
                                    Email Address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <input
                                        id="email"
                                        type="email"
                                        autoComplete="username"
                                        required
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        placeholder="admin@example.com"
                                        className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-red-50"
                                    />
                                </div>
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-semibold text-slate-800"
                                >
                                    Password
                                </label>

                                <div className="relative">
                                    <LockKeyhole
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                                    />
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        autoComplete="current-password"
                                        required
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                        placeholder="Enter your password"
                                        className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-12 text-sm font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-red-50"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((value) => !value)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                                >
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex w-full items-center justify-center rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-200 transition hover:bg-brand-700 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {submitting ? 'Signing in...' : 'Sign In to Admin Panel'}
                            </button>
                        </form>

                        <p className="mt-8 text-center text-xs leading-5 text-slate-400">
                            Protected administrative access. Unauthorized access is not permitted.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    )
}
