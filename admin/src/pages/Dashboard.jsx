
import { useAuth } from '../context/AuthContext'

export default function Dashboard() {
    const { admin, logout } = useAuth()

    const handleLogout = async () => {
        await logout()
    }

    return (
        <main className="min-h-screen bg-slate-50">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-6 py-5">
                <div>
                    <h1 className="text-xl font-bold text-slate-900">
                        DropOfHope Admin
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Administration Dashboard
                    </p>
                </div>

                <button
                    onClick={handleLogout}
                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                    Logout
                </button>
            </header>

            <section className="p-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                    <p className="text-sm text-slate-500">Welcome back,</p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900">
                        {admin?.name || 'Administrator'}
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        {admin?.email}
                    </p>

                    <div className="mt-6 rounded-xl bg-red-50 p-4">
                        <p className="text-sm font-semibold text-brand-700">
                            Admin Authentication Successful
                        </p>
                        <p className="mt-1 text-sm text-slate-600">
                            Your Admin Panel is connected to the DropOfHope Backend.
                            Dashboard statistics will be added in the next step.
                        </p>
                    </div>
                </div>
            </section>
        </main>
    )
}
