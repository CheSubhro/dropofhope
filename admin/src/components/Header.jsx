
import { Bell, Menu, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Header({ onMenuClick }) {
    const { admin } = useAuth()

    const initial = admin?.name?.charAt(0)?.toUpperCase() || 'A'

    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onMenuClick}
                    className="rounded-xl border border-slate-200 p-2.5 text-slate-600 hover:bg-slate-50 lg:hidden"
                    aria-label="Open navigation"
                >
                    <Menu size={20} />
                </button>

                <div>
                    <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                        Administration
                    </h2>
                    <p className="hidden text-xs text-slate-500 sm:block">
                        Manage your DropOfHope platform
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
                <div className="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700 sm:flex">
                    <ShieldCheck size={15} />
                    Super Admin
                </div>

                <button
                    type="button"
                    aria-label="Notifications"
                    title="Notifications"
                    className="relative rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100"
                >
                    <Bell size={20} />
                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand-500 ring-2 ring-white" />
                </button>

                <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3 sm:pl-5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700">
                        {initial}
                    </div>

                    <div className="hidden sm:block">
                        <p className="max-w-36 truncate text-sm font-bold text-slate-800">
                            {admin?.name || 'Administrator'}
                        </p>
                        <p className="text-xs text-slate-500">Super Admin</p>
                    </div>
                </div>
            </div>
        </header>
    )
}
