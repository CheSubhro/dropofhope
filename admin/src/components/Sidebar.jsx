
import { NavLink } from 'react-router-dom'
import {
    LayoutDashboard,
    Users,
    Droplets,
    Tent,
    UserRound,
    Stethoscope,
    Wallet,
    X,
    HeartPulse,
    LogOut,
    ClipboardList,
    CalendarDays,
    Settings
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const menuItems = [
    {
        label: 'Dashboard',
        path: '/dashboard',
        icon: LayoutDashboard,
        enabled: true,
    },
    {
        label: 'Donor Management',
        path: '/donors',
        icon: Users,
        enabled: true,
    },
    {
        label: 'Blood Request Management',
        path: '/blood-requests',
        icon: ClipboardList,
        enabled: true,
    },
    {
        label: 'Camp Management',
        path: '/camps',
        icon: CalendarDays,
        enabled: true,
    },
    {
        label: 'Member Management',
        path: '/members',
        icon: Users,
        enabled: true,
    },
    {
        label: 'Doctor Management',
        path: '/doctors',
        icon: Stethoscope,
        enabled: true,
    },
    {
        label: 'Donation Management',
        path: '/donations',
        icon: Wallet,
        enabled: true,
    },
    {
        label: 'Account Settings',
        path: '/settings',
        icon: Settings,
        enabled: true,
    }
]

export default function Sidebar({ open, onClose }) {
    const { logout } = useAuth()

    const handleLogout = async () => {
        await logout()
    }

    return (
        <>
            {open && (
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-950 text-white transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600">
                            <HeartPulse size={25} />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold">DropOfHope</h1>
                            <p className="text-xs text-slate-400">Admin Panel</p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
                        aria-label="Close sidebar"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="px-4 pt-7">
                    <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
                        Main Menu
                    </p>

                    <nav className="space-y-1">
                        {menuItems.map((item) => {
                            const Icon = item.icon

                            if (!item.enabled) {
                                return (
                                    <div
                                        key={item.label}
                                        title="Coming soon"
                                        className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500"
                                    >
                                        <Icon size={19} />
                                        <span className="flex-1">{item.label}</span>
                                        <span className="rounded-md bg-white/5 px-2 py-1 text-[9px] font-semibold uppercase">
                                            Soon
                                        </span>
                                    </div>
                                )
                            }

                            return (
                                <NavLink
                                    key={item.label}
                                    to={item.path}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition ${isActive
                                            ? 'bg-brand-600 text-white shadow-lg shadow-red-950/30'
                                            : 'text-slate-400 hover:bg-white/5 hover:text-white'
                                        }`
                                    }
                                >
                                    <Icon size={19} />
                                    {item.label}
                                </NavLink>
                            )
                        })}
                    </nav>
                </div>

                <div className="mt-auto border-t border-white/10 p-4">
                    <div className="mb-3 rounded-xl bg-white/5 p-3">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                            <span className="h-2 w-2 rounded-full bg-emerald-400" />
                            System Connected
                        </div>
                        <p className="mt-1 pl-4 text-xs text-slate-400">
                            DropOfHope Administration
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>
        </>
    )
}
