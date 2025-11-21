import { useState, useEffect } from 'react'
import { DashboardLayout } from '@/components/dashboard-layout'
import { ProtectedRoute } from '@/components/protected-route'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Plus, Pencil, Trash2, Search, Loader2 } from 'lucide-react'
// 1. IMPORTAMOS CONTROLLER
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { api } from '../../contexts/auth-context'

const productSchema = z.object({
    name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres'),
    sku: z.string().min(3, 'El SKU es requerido'),
    price: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, 'Precio inválido'),
    stock: z.string().refine((val) => !isNaN(parseInt(val)) && parseInt(val) >= 0, 'Stock inválido'),
})

type ProductFormValues = z.infer<typeof productSchema>

interface Product {
    id: number;
    name: string;
    sku: string;
    price: string | number;
    stock: number;
}

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [searchTerm, setSearchTerm] = useState('')
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)

    const form = useForm<ProductFormValues>({
        resolver: zodResolver(productSchema),
        defaultValues: { name: '', sku: '', price: '', stock: '' },
    })

    const fetchProducts = async () => {
        try {
            setIsLoading(true)
            const { data } = await api.get('/products')
            setProducts(data)
        } catch (error) {
            console.error("Error cargando productos", error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => { fetchProducts() }, [])

    const filteredProducts = products.filter(product =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.sku.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const onSubmit = async (data: ProductFormValues) => {
        console.log("Enviando datos:", data); // Para depuración
        try {
            const payload = {
                name: data.name,
                sku: data.sku,
                price: parseFloat(data.price),
                stock: parseInt(data.stock),
            }

            if (editingProduct) {
                await api.patch(`/products/${editingProduct.id}`, payload)
            } else {
                await api.post('/products', payload)
            }
            
            await fetchProducts()
            setIsDialogOpen(false)
            resetForm()
        } catch (error: any) {
            console.error(error)
            alert(error.response?.data?.message || "Error al guardar producto")
        }
    }

    const handleEdit = (product: Product) => {
        setEditingProduct(product)
        // Al usar Controller, el reset funciona mejor así:
        form.reset({
            name: product.name,
            sku: product.sku,
            price: product.price.toString(),
            stock: product.stock.toString(),
        })
        setIsDialogOpen(true)
    }

    const handleDelete = async (id: number) => {
        if (!confirm('¿Eliminar producto?')) return;
        try {
            await api.delete(`/products/${id}`)
            fetchProducts()
        } catch (error: any) {
            // Si el error es por clave foránea (tiene pedidos), Prisma tira un error específico
            console.error(error);
            alert("No se puede eliminar: El producto probablemente tiene pedidos asociados.")
        }
    }

    const resetForm = () => {
        setEditingProduct(null)
        form.reset({ name: '', sku: '', price: '', stock: '' })
    }

    return (
        <ProtectedRoute>
            <DashboardLayout>
                <div className="space-y-8">
                    <div className="flex justify-between items-center">
                        <h1 className="text-4xl font-bold">Productos</h1>
                        <Button onClick={() => { resetForm(); setIsDialogOpen(true) }}>
                            <Plus className="mr-2 h-4 w-4" /> Nuevo Producto
                        </Button>
                    </div>

                    {/* Dialogo de Creación/Edición */}
                    <Dialog open={isDialogOpen} onOpenChange={(open) => { if(!open) resetForm(); setIsDialogOpen(open) }}>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editingProduct ? 'Editar' : 'Crear'} Producto</DialogTitle>
                                {/* 👇 AGREGAMOS ESTO PARA QUE DESAPAREZCA LA ADVERTENCIA 👇 */}
                                <DialogDescription>
                                    Ingresa los detalles del producto a continuación.
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                
                                {/* NOMBRE CON CONTROLLER */}
                                <div className="space-y-2">
                                    <Label>Nombre</Label>
                                    <Controller
                                        name="name"
                                        control={form.control}
                                        render={({ field }) => (
                                            <Input {...field} placeholder="Nombre del producto" />
                                        )}
                                    />
                                    {form.formState.errors.name && <p className="text-red-500 text-sm">{form.formState.errors.name.message}</p>}
                                </div>

                                {/* SKU CON CONTROLLER */}
                                <div className="space-y-2">
                                    <Label>SKU</Label>
                                    <Controller
                                        name="sku"
                                        control={form.control}
                                        render={({ field }) => (
                                            <Input {...field} placeholder="COD-001" />
                                        )}
                                    />
                                    {form.formState.errors.sku && <p className="text-red-500 text-sm">{form.formState.errors.sku.message}</p>}
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    {/* PRECIO CON CONTROLLER */}
                                    <div className="space-y-2">
                                        <Label>Precio</Label>
                                        <Controller
                                            name="price"
                                            control={form.control}
                                            render={({ field }) => (
                                                <Input {...field} type="number" step="0.01" />
                                            )}
                                        />
                                    </div>
                                    {/* STOCK CON CONTROLLER */}
                                    <div className="space-y-2">
                                        <Label>Stock</Label>
                                        <Controller
                                            name="stock"
                                            control={form.control}
                                            render={({ field }) => (
                                                <Input {...field} type="number" />
                                            )}
                                        />
                                    </div>
                                </div>

                                <DialogFooter>
                                    <Button type="submit">Guardar</Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>

                    {/* Tabla y Buscador (Igual que antes) */}
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input className="pl-10" placeholder="Buscar..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                    </div>

                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader className="bg-gray-50">
                                <TableRow>
                                    <TableHead>Nombre</TableHead>
                                    <TableHead>SKU</TableHead>
                                    <TableHead>Precio</TableHead>
                                    <TableHead>Stock</TableHead>
                                    <TableHead className="text-right">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? <TableRow><TableCell colSpan={5} className="text-center h-24"><Loader2 className="animate-spin mx-auto"/></TableCell></TableRow> 
                                : filteredProducts.map((p) => (
                                    <TableRow key={p.id}>
                                        <TableCell>{p.name}</TableCell>
                                        <TableCell>{p.sku}</TableCell>
                                        <TableCell>${Number(p.price).toFixed(2)}</TableCell>
                                        <TableCell>{p.stock}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="icon" onClick={() => handleEdit(p)}><Pencil className="h-4 w-4"/></Button>
                                            <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(p.id)}><Trash2 className="h-4 w-4"/></Button>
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