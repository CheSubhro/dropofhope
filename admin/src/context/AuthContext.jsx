
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [admin, setAdmin] = useState(null)
    const [loading, setLoading] = useState(true)

    const logout = useCallback(async () => {
        try {
            if (sessionStorage.getItem('adminToken')) {
                await api.post('/admin/auth/logout')
            }
        } catch (error) {
            console.error('Logout request failed:', error)
        } finally {
            sessionStorage.removeItem('adminToken')
            setAdmin(null)
        }
    }, [])

    const login = async (email, password) => {
        const response = await api.post('/admin/auth/login', {
            email,
            password,
        })

        const { token, admin: adminData } = response.data

        if (!token || !adminData) {
            throw new Error('Invalid login response from server')
        }

        sessionStorage.setItem('adminToken', token)
        setAdmin(adminData)

        return adminData
    }

    const verifyAdmin = useCallback(async () => {
        const token = sessionStorage.getItem('adminToken')

        if (!token) {
            setAdmin(null)
            setLoading(false)
            return
        }

        try {
            const response = await api.get('/admin/auth/me')
            setAdmin(response.data.admin)
        } catch (error) {
            sessionStorage.removeItem('adminToken')
            setAdmin(null)
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        verifyAdmin()
    }, [verifyAdmin])

    const value = {
        admin,
        loading,
        isAuthenticated: Boolean(admin),
        login,
        logout,
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error('useAuth must be used inside AuthProvider')
    }

    return context
}
