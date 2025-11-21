import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
// Importamos la instancia API
import { api } from '../../contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function RegisterPage() {
    // const [name, setName] = useState('') // El backend actual fase 3 no guarda nombre en User, solo email/pass
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [error, setError] = useState('')
    const [isLoadingLocal, setIsLoadingLocal] = useState(false)
    
    const navigate = useNavigate()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setIsLoadingLocal(true)

        if (!email || !password || !confirmPassword) {
            setError('Por favor completa todos los campos')
            setIsLoadingLocal(false)
            return
        }

        if (password.length < 6) {
            setError('La contraseña debe tener al menos 6 caracteres')
            setIsLoadingLocal(false)
            return
        }

        if (password !== confirmPassword) {
            setError('Las contraseñas no coinciden')
            setIsLoadingLocal(false)
            return
        }

        try {
            // Llamada real al endpoint de registro
            await api.post('/auth/register', { email, password })
            
            // Si sale bien, redirigimos al login
            alert('Cuenta creada con éxito. Por favor inicia sesión.')
            navigate('/login')

        } catch (err: any) {
            console.error(err)
            setError(err.response?.data?.message || 'Error al crear la cuenta')
        } finally {
            setIsLoadingLocal(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold text-balance">Crear Cuenta</CardTitle>
                    <CardDescription>
                        Completa el formulario para registrarte
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Campo Nombre Opcional (Visual) */}
                        {/* <div className="space-y-2">
                            <Label htmlFor="name">Nombre</Label>
                            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                        </div> */}
                        
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="tu@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoadingLocal}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Contraseña</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoadingLocal}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirmar Contraseña</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                disabled={isLoadingLocal}
                            />
                        </div>
                        {error && (
                            <div className="text-sm text-red-600 bg-red-100 p-3 rounded-md">
                                {error}
                            </div>
                        )}
                        <Button type="submit" className="w-full" disabled={isLoadingLocal}>
                            {isLoadingLocal ? 'Creando cuenta...' : 'Crear Cuenta'}
                        </Button>
                    </form>
                    <div className="mt-4 text-center text-sm">
                        <span className="text-muted-foreground">¿Ya tienes cuenta? </span>
                        <Link to="/login" className="text-primary hover:underline font-medium">
                            Inicia sesión
                        </Link>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}