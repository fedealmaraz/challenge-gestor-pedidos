import { useEffect, useState } from 'react'
import { DashboardLayout } from '@/components/dashboard-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, ShoppingCart, Package, DollarSign, Loader2 } from 'lucide-react'
import { api } from '@/contexts/auth-context'

// Definimos la forma de los datos que vienen del backend
interface DashboardStats {
    totalOrders: number;
    totalProducts: number;
    totalCustomers: number;
    totalSales: number | string; // Prisma a veces devuelve decimales como string
    recentOrders: any[];
}

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats>({
        totalOrders: 0,
        totalProducts: 0,
        totalCustomers: 0,
        totalSales: 0,
        recentOrders: []
    })
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Llamamos al nuevo endpoint que creamos
                const { data } = await api.get('/orders/stats')
                setStats(data)
            } catch (error) {
                console.error("Error cargando estadísticas", error)
            } finally {
                setIsLoading(false)
            }
        }
        fetchStats()
    }, [])

    if (isLoading) {
        return (
            <DashboardLayout>
                <div className="flex h-[50vh] items-center justify-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                </div>
            </DashboardLayout>
        )
    }

    return (
        <DashboardLayout>
            <div className="space-y-8 p-2">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                    <p className="text-muted-foreground">Resumen en tiempo real de tu negocio</p>
                </div>

                {/* Tarjetas de Estadísticas */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Ventas Totales</CardTitle>
                            <DollarSign className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">
                                ${Number(stats.totalSales).toFixed(2)}
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Clientes</CardTitle>
                            <Users className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalCustomers}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Productos</CardTitle>
                            <Package className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalProducts}</div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium">Pedidos</CardTitle>
                            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold">{stats.totalOrders}</div>
                        </CardContent>
                    </Card>
                </div>

                {/* Actividad Reciente */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                    <Card className="col-span-4">
                        <CardHeader>
                            <CardTitle>Actividad Reciente</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-8">
                                {stats.recentOrders.length === 0 ? (
                                    <p className="text-sm text-muted-foreground">No hay pedidos recientes.</p>
                                ) : (
                                    stats.recentOrders.map((order) => (
                                        <div key={order.id} className="flex items-center border-b pb-4 last:border-0">
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium leading-none">
                                                    {order.customer?.name || 'Cliente Desconocido'}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Pedido #{order.id} - {new Date(order.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="ml-auto font-medium">
                                                +${Number(order.total).toFixed(2)}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </DashboardLayout>
    )
}