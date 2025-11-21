import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard-layout'
import { ProtectedRoute } from '@/components/protected-route'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Plus, Trash2, Search, ShoppingCart, Loader2 } from 'lucide-react'
// Importamos Controller
import { useForm, useFieldArray, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { cn } from '@/lib/utils'
import { api } from '../../contexts/auth-context'

// Interfaces
interface Product { id: number; name: string; price: string | number; stock: number }
interface Customer { id: number; name: string }
interface Order { 
    id: number; 
    customer: { name: string }; 
    items: { id: number }[]; 
    total: string; 
    status: string; 
    createdAt: string 
}

const orderItemSchema = z.object({
    productId: z.string().min(1, 'Selecciona un producto'),
    quantity: z.string().refine((val) => !isNaN(parseInt(val)) && parseInt(val) >= 1, {
        message: 'Mínimo 1'
    })
})

const orderSchema = z.object({
    clientId: z.string().min(1, 'Selecciona un cliente'),
    items: z.array(orderItemSchema).min(1, 'Agrega al menos un producto'),
})

type OrderFormValues = z.infer<typeof orderSchema>

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([])
    const [products, setProducts] = useState<Product[]>([])
    const [customers, setCustomers] = useState<Customer[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    const form = useForm<OrderFormValues>({
        resolver: zodResolver(orderSchema),
        defaultValues: {
            clientId: '',
            items: [{ productId: '', quantity: '1' }],
        },
    })

    const { fields, append, remove } = useFieldArray({
        control: form.control,
        name: 'items',
    })

    const fetchData = async () => {
        setIsLoading(true)
        try {
            const [ordersRes, productsRes, customersRes] = await Promise.all([
                api.get('/orders'),
                api.get('/products'),
                api.get('/customers')
            ])
            setOrders(ordersRes.data)
            setProducts(productsRes.data)
            setCustomers(customersRes.data)
        } catch (error) {
            console.error("Error cargando datos", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => { fetchData() }, [])

    const onSubmit = async (data: OrderFormValues) => {
        try {
            const payload = {
                customerId: parseInt(data.clientId),
                items: data.items.map(item => ({
                    productId: parseInt(item.productId),
                    qty: parseInt(item.quantity)
                }))
            }

            await api.post('/orders', payload)
            await fetchData()
            
            form.reset({ clientId: '', items: [{ productId: '', quantity: '1' }] })
            setIsDialogOpen(false)
        } catch (error: any) {
            console.error(error)
            alert(error.response?.data?.message || "Error al crear pedido")
        }
    }

    const filteredOrders = orders.filter(order =>
        order.customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.id.toString().includes(searchTerm)
    )

    // Observamos cambios para recalcular total en vivo
    const watchedItems = form.watch('items')

    const calculateTotal = () => {
        return watchedItems.reduce((sum, item) => {
            const product = products.find(p => p.id.toString() === item.productId)
            const price = product ? Number(product.price) : 0
            const qty = parseInt(item.quantity) || 0
            return sum + (price * qty)
        }, 0)
    }

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-8">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-4xl font-bold tracking-tight text-foreground">Pedidos</h1>
                            <p className="text-muted-foreground mt-2 text-lg">Gestiona tus ventas</p>
                        </div>
                        <Dialog open={isDialogOpen} onOpenChange={(open) => {
                            if(!open) form.reset({ clientId: '', items: [{ productId: '', quantity: '1' }] })
                            setIsDialogOpen(open)
                        }}>
                            <DialogTrigger asChild>
                                <Button size="lg" className="shadow-lg shadow-primary/20">
                                    <Plus className="mr-2 h-5 w-5" /> Nuevo Pedido
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
                                <DialogHeader>
                                    <DialogTitle>Nuevo Pedido</DialogTitle>
                                    <DialogDescription>El stock se descuenta al confirmar.</DialogDescription>
                                </DialogHeader>
                                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                    
                                    {/* SELECTOR DE CLIENTE (Con Controller) */}
                                    <div className="space-y-2">
                                        <Label>Cliente</Label>
                                        <Controller
                                            name="clientId"
                                            control={form.control}
                                            render={({ field }) => (
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Selecciona un cliente" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {customers.map((c) => (
                                                            <SelectItem key={c.id} value={c.id.toString()}>
                                                                {c.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            )}
                                        />
                                        {form.formState.errors.clientId && (
                                            <p className="text-sm text-red-500">{form.formState.errors.clientId.message}</p>
                                        )}
                                    </div>

                                    {/* PRODUCTOS */}
                                    <div className="space-y-4 border rounded-md p-4 bg-gray-50/50">
                                        <div className="flex items-center justify-between">
                                            <Label>Productos</Label>
                                            <Button type="button" variant="outline" size="sm" onClick={() => append({ productId: '', quantity: '1' })}>
                                                <Plus className="mr-2 h-4 w-4" /> Agregar
                                            </Button>
                                        </div>
                                        
                                        {fields.map((field, index) => (
                                            <div key={field.id} className="flex gap-3 items-start">
                                                <div className="flex-1 space-y-2">
                                                    {/* SELECTOR PRODUCTO (Con Controller) */}
                                                    <Controller
                                                        name={`items.${index}.productId`}
                                                        control={form.control}
                                                        render={({ field }) => (
                                                            <Select onValueChange={field.onChange} value={field.value}>
                                                                <SelectTrigger>
                                                                    <SelectValue placeholder="Producto..." />
                                                                </SelectTrigger>
                                                                <SelectContent>
                                                                    {products.map((p) => (
                                                                        <SelectItem key={p.id} value={p.id.toString()}>
                                                                            {p.name} (${Number(p.price).toFixed(2)}) | Stock: {p.stock}
                                                                        </SelectItem>
                                                                    ))}
                                                                </SelectContent>
                                                            </Select>
                                                        )}
                                                    />
                                                </div>
                                                <div className="w-24 space-y-2">
                                                    {/* INPUT CANTIDAD (Con Controller -> SOLUCIÓN BUG 3) */}
                                                    <Controller
                                                        name={`items.${index}.quantity`}
                                                        control={form.control}
                                                        render={({ field }) => (
                                                            <Input 
                                                                type="number" 
                                                                min="1" 
                                                                {...field}
                                                                onChange={(e) => field.onChange(e.target.value)}
                                                            />
                                                        )}
                                                    />
                                                </div>
                                                {fields.length > 1 && (
                                                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="text-red-500 mt-1">
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        ))}
                                    </div>

                                    <div className="border-t pt-4 flex justify-between items-center">
                                        <span className="text-lg font-medium">Total Estimado:</span>
                                        <span className="text-2xl font-bold text-primary">
                                            ${calculateTotal().toFixed(2)}
                                        </span>
                                    </div>

                                    <DialogFooter>
                                        <Button type="submit">Confirmar Pedido</Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                    </div>

                    {/* Tabla de Pedidos */}
                    <div className="rounded-lg border bg-card shadow-sm overflow-hidden">
                        <Table>
                            <TableHeader className="bg-gray-50">
                                <TableRow>
                                    <TableHead>ID</TableHead>
                                    <TableHead>Cliente</TableHead>
                                    <TableHead>Items</TableHead>
                                    <TableHead>Total</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead>Fecha</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    <TableRow><TableCell colSpan={6} className="text-center py-10"><Loader2 className="animate-spin mx-auto" /></TableCell></TableRow>
                                ) : filteredOrders.map((order) => (
                                    <TableRow key={order.id}>
                                        <TableCell className="font-mono">#{order.id}</TableCell>
                                        <TableCell>{order.customer?.name || 'Desconocido'}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-2 text-muted-foreground">
                                                <ShoppingCart className="h-3.5 w-3.5" />
                                                <span>{order.items?.length || 0}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-bold">${Number(order.total).toFixed(2)}</TableCell>
                                        <TableCell>
                                            <Badge variant={order.status === 'CONFIRMED' ? 'default' : 'secondary'}>
                                                {order.status}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-muted-foreground text-sm">
                                            {new Date(order.createdAt).toLocaleDateString()}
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