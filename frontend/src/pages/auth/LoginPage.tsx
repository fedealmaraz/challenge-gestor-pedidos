import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom' // Agregamos useNavigate
// IMPORTANTE: Ajusta la ruta relativa si es necesario (sube 2 niveles: pages -> src -> contexts)
import { useAuth, api } from '../../contexts/auth-context' 
import { Button } from '@/components/ui/button' // Si te da error, cambia @ por ../../
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoginPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [isLoadingLocal, setIsLoadingLocal] = useState(false) // Estado de carga local
    
    const { login } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setIsLoadingLocal(true)

        if (!email || !password) {
            setError('Por favor completa todos los campos')
            setIsLoadingLocal(false)
            return
        }

        try {
            // 1. Llamada Real al Backend
            const { data } = await api.post('/auth/login', { email, password })
            
            // 2. Guardar Token en Contexto
            login(data.accessToken)

            // 3. Redirigir al Dashboard
            navigate('/dashboard')
            
        } catch (err: any) {
            console.error(err)
            setError(err.response?.data?.message || 'Credenciales inválidas')
        } finally {
            setIsLoadingLocal(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center p-4">
            <Card className="w-full max-w-md border-none shadow-2xl rounded-xl overflow-hidden">
                <CardHeader className="space-y-1 text-center pt-10 pb-6">
                    <CardTitle className="text-3xl font-bold tracking-tight">Login</CardTitle>
                    <CardDescription className="text-base">
                        Ingresa tus credenciales para acceder
                    </CardDescription>
                </CardHeader>
                <CardContent className="px-8 pb-10">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="tu@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoadingLocal}
                                className="h-12 bg-gray-50 border-gray-200 focus:bg-white transition-all"
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Contraseña</Label>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoadingLocal}
                                className="h-12 bg-gray-50 border-gray-200 focus:bg-white transition-all"
                            />
                        </div>
                        {error && (
                            <div className="text-sm text-destructive bg-red-100 text-red-600 p-3 rounded-md text-center">
                                {error}
                            </div>
                        )}
                        <Button type="submit" className="w-full h-12 text-base font-semibold" disabled={isLoadingLocal}>
                            {isLoadingLocal ? 'Iniciando sesión...' : 'Iniciar Sesión'}
                        </Button>
                    </form>
                    <div className="mt-8 text-center text-sm">
                        <span className="text-muted-foreground">¿No tienes cuenta? </span>
                        <Link to="/register" className="text-primary hover:underline font-semibold">
                            Regístrate
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}