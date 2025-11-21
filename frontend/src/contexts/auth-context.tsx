import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useNavigate, useLocation } from 'react-router-dom' // Importar useLocation
import axios from 'axios'

export const api = axios.create({
    baseURL: 'http://localhost:3000/api',
})

interface User {
    userId: number
    email: string
}

interface AuthContextType {
    user: User | null
    login: (token: string) => Promise<void> // Ahora devuelve una Promesa
    logout: () => void
    isLoading: boolean
    isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'))
    const [isLoading, setIsLoading] = useState(true)
    const navigate = useNavigate()
    const location = useLocation()

    // Función auxiliar para cargar usuario
    const fetchUser = async (currentToken: string) => {
        api.defaults.headers.common['Authorization'] = `Bearer ${currentToken}`
        try {
            const { data } = await api.get('/auth/me')
            setUser(data)
            return true
        } catch (error) {
            console.error('Token inválido')
            localStorage.removeItem('token')
            setToken(null)
            setUser(null)
            return false
        }
    }

    // Efecto inicial (solo al recargar la página)
    useEffect(() => {
        const initAuth = async () => {
            if (token) {
                await fetchUser(token)
            }
            setIsLoading(false)
        }
        initAuth()
    }, []) // Solo se ejecuta al montar

    // Función de Login MEJORADA
    const login = async (newToken: string) => {
        setIsLoading(true)
        localStorage.setItem('token', newToken)
        setToken(newToken)
        // Esperamos a cargar el usuario ANTES de soltar el proceso
        await fetchUser(newToken) 
        setIsLoading(false)
    }

    const logout = () => {
        localStorage.removeItem('token')
        setToken(null)
        setUser(null)
        delete api.defaults.headers.common['Authorization']
        navigate('/login')
    }

    const isAuthenticated = !!user

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading, isAuthenticated }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}