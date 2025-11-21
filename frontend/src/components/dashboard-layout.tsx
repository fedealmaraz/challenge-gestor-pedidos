import { useAuth } from '@/contexts/auth-context'
import { Button } from '@/components/ui/button'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Package, Users, ShoppingCart, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'

const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Productos', href: '/dashboard/products', icon: Package },
    { name: 'Clientes', href: '/dashboard/clients', icon: Users },
    { name: 'Pedidos', href: '/dashboard/orders', icon: ShoppingCart },
]

export function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuth()
    const location = useLocation()
    const [sidebarOpen, setSidebarOpen] = useState(false)

    return (
        <div className="flex h-screen overflow-hidden bg-transparent p-4 md:p-6">
            <div className="flex w-full h-full overflow-hidden rounded-xl bg-card shadow-xl border ring-1 ring-black/5">
                {/* Mobile sidebar backdrop */}
                {sidebarOpen && (
                    <div 
                        className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <aside className={cn(
                    "fixed inset-y-0 left-0 z-50 w-64 transform bg-card border-r transition-transform duration-200 ease-in-out lg:translate-x-0 lg:static lg:inset-0",
                    sidebarOpen ? "translate-x-0" : "-translate-x-full"
                )}>
                    <div className="flex h-full flex-col bg-gray-50/50">
                        {/* Logo */}
                        <div className="flex h-20 items-center justify-between px-6">
                            <h1 className="text-2xl font-bold text-foreground tracking-tight">Sistema</h1>
                            <Button
                                variant="ghost"
                                size="icon-sm"
                                className="lg:hidden"
                                onClick={() => setSidebarOpen(false)}
                            >
                                <X className="h-5 w-5" />
                            </Button>
                        </div>

                        {/* Navigation */}
                        <nav className="flex-1 space-y-2 px-4 py-4">
                            {navigation.map((item) => {
                                const isActive = location.pathname === item.href
                                return (
                                    <Link
                                        key={item.name}
                                        to={item.href}
                                        onClick={() => setSidebarOpen(false)}
                                        className={cn(
                                            "flex items-center gap-3 rounded-md px-4 py-3 text-sm font-medium transition-all duration-200",
                                            isActive
                                                ? "bg-primary/10 text-primary shadow-sm"
                                                : "text-muted-foreground hover:bg-white hover:text-foreground hover:shadow-sm"
                                        )}
                                    >
                                        <item.icon className={cn("h-5 w-5", isActive ? "text-primary" : "text-muted-foreground")} />
                                        {item.name}
                                    </Link>
                                )
                            })}
                        </nav>

                        {/* User section */}
                        <div className="p-4 mt-auto">
                            <div className="rounded-lg bg-white p-4 shadow-sm border">
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                        {/* CORRECCIÓN: Usamos la inicial del email */}
                                        {user?.email?.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        {/* CORRECCIÓN: Texto fijo y email abajo */}
                                        <p className="text-sm font-semibold truncate text-foreground">Usuario</p>
                                        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    className="w-full justify-start text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                    onClick={logout}
                                >
                                    <LogOut className="h-4 w-4 mr-2" />
                                    Cerrar Sesión
                                </Button>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main content */}
                <div className="flex flex-1 flex-col overflow-hidden bg-white">
                    {/* Top bar */}
                    <header className="flex h-16 items-center gap-4 border-b bg-white px-6 lg:hidden">
                        <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu className="h-5 w-5" />
                        </Button>
                        <div className="flex-1" />
                    </header>

                    {/* Page content */}
                    <main className="flex-1 overflow-y-auto p-8">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    )
}