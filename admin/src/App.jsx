
import { Navigate, Route, Routes } from 'react-router-dom'

import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './layouts/AdminLayout'
import Donors from './pages/Donors'
import BloodRequests from './pages/BloodRequests'
import Camps from './pages/Camps'
import Members from './pages/Members'
import Doctors from './pages/Doctors'
import Donations from './pages/Donations'
import Settings from './pages/Settings'

export default function App() {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />

            <Route element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/donors" element={<Donors />} />
                    <Route path="/blood-requests" element={<BloodRequests />} />
                    <Route path="/camps" element={<Camps />} />
                    <Route path="/members" element={<Members />} />
                    <Route path="/doctors" element={<Doctors />} />
                    <Route path="/donations" element={<Donations />} />
                    <Route path="/settings" element={<Settings />} />
                </Route>
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    )
}
