import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard-layout'
import { ProtectedRoute } from '@/components/protected-route'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, Loader2 } from 'lucide-react'
// 1. Importamos Controller para arreglar el problema de los inputs
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { api } from '../../contexts/auth-context'

const clientSchema = z.object({
    name: z.string().min(2, 'El nombre es obligatorio'),
    email: z.string().email('Email inválido'),
})

type ClientFormValues = z.infer<typeof clientSchema>

interface Client {
    id: number
    name: string
    email: string
}

export default function ClientsPage() {
    const [clients, setClients] = useState<Client[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingClient, setEditingClient] = useState<Client | null>(null)

    const form = useForm<ClientFormValues>({
        resolver: zodResolver(clientSchema),
        defaultValues: { name: '', email: '' },
    })

    const fetchClients = async () => {
        try {
            setIsLoading(true)
            const { data } = await api.get('/customers')
            setClients(data)
        } catch (error) {
            console.error("Error cargando clientes", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => { fetchClients() }, [])

    const filteredClients = clients.filter(client =>
        client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const onSubmit = async (data: ClientFormValues) => {
        try {
            if (editingClient) {
                await api.patch(`/customers/${editingClient.id}`, data)
            } else {
                await api.post('/customers', data)
            }
            await fetchClients()
            setIsDialogOpen(false)
            resetForm()
        } catch (error: any) {
            console.error(error)
            alert(error.response?.data?.message || "Error al guardar cliente")
        }
    }

    const handleEdit = (client: Client) => {
        setEditingClient(client)
        // Con Controller, el reset funciona perfecto
        form.reset({ name: client.name, email: client.email })
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('¿Eliminar cliente?')) return;
        try {
            await api.delete(`/customers/${id}`)
            fetchClients()
        } catch (error: any) {
            alert("No se puede eliminar: El cliente tiene pedidos asociados.")
        }
    }

    const resetForm = () => {
        setEditingClient(null)
        form.reset({ name: '', email: '' })
    }

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-8">
                    <div className="flex justify-between items-center">
                        <h1 className="text-4xl font-bold">Clientes</h1>
                        <Button onClick={() => { resetForm(); setIsDialogOpen(true) }}>
                            <Plus className="mr-2 h-4 w-4" /> Nuevo Cliente
                        </Button>
                    </div>

                    <Dialog open={isDialogOpen} onOpenChange={(open) => { if(!open) resetForm(); setIsDialogOpen(open) }}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editingClient ? 'Editar' : 'Crear'} Cliente</DialogTitle>
                                <DialogDescription>Gestiona la información del cliente.</DialogDescription>
                            </DialogHeader>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                
                                {/* NOMBRE CON CONTROLLER (Solución del bug) */}
                                <div className="space-y-2">
                                    <Label>Nombre</Label>
                                    <Controller
                                        name="name"
                                        control={form.control}
                                        render={({ field }) => (
                                            <Input {...field} placeholder="Nombre completo" />
                                        )}
                                    />
                                    {form.formState.errors.name && <p className="text-red-500 text-sm">{form.formState.errors.name.message}</p>}
                                </div>

                                {/* EMAIL CON CONTROLLER (Solución del bug) */}
                                <div className="space-y-2">
                                    <Label>Email</Label>
                                    <Controller
                                        name="email"
                                        control={form.control}
                                        render={({ field }) => (
                                            <Input {...field} type="email" placeholder="correo@ejemplo.com" />
                                        )}
                                    />
                                    {form.formState.errors.email && <p className="text-red-500 text-sm">{form.formState.errors.email.message}</p>}
                                </div>

                                <DialogFooter>
                                    <Button type="submit">Guardar</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>

                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input className="pl-10" placeholder="Buscar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>

                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader className="bg-gray-50">
                                <TableRow>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? <TableRow><TableCell colSpan={3} className="text-center h-24"><Loader2 className="animate-spin mx-auto"/></TableCell></TableRow>
                                : filteredClients.map((c) => (
                                    <TableRow key={c.id}>
                                        <TableCell>{c.name}</TableCell>
                                        <TableCell>{c.email}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(c)}><Pencil className="h-4 w-4"/></Button>
                                            <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(c.id)}><Trash2 className="h-4 w-4"/></Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </DashboardLayout>
        </ProtectedRoute>
    )
}