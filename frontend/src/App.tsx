import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from '@/contexts/auth-context'
import { DataProvider } from '@/contexts/data-context' // Mantenemos esto por ahora para no romper las páginas de v0
import { ProtectedRoute } from '@/components/protected-route'

// Páginas
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import ProductsPage from '@/pages/products/ProductsPage'
import ClientsPage from '@/pages/clients/ClientsPage'
import OrdersPage from '@/pages/orders/OrdersPage'

function AppRoutes() {
    return (
        <Routes>
            {/* 1. Rutas Públicas */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* 2. Rutas Privadas (Protegidas) */}
            {/* Usamos un Route "layout" que no renderiza nada visual, solo protege a sus hijos */}
            <Route element={<ProtectedRoute><DashboardLayoutWrapper /></ProtectedRoute>}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/dashboard/products" element={<ProductsPage />} />
                <Route path="/dashboard/clients" element={<ClientsPage />} />
                <Route path="/dashboard/orders" element={<OrdersPage />} />
            </Route>

            {/* 3. Redirección por defecto */}
            {/* Si entran a la raíz "/", intentamos ir al dashboard. 
                Si no tienen sesión, el ProtectedRoute (arriba) los mandará al login automáticamente. */}
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    )
}

// Componente auxiliar para no repetir ProtectedRoute en cada línea
// (Opcional: Si DashboardPage ya tiene el Layout, esto solo pasa los children)
import { Outlet } from 'react-router-dom'
const DashboardLayoutWrapper = () => {
    return <Outlet /> 
}

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                {/* El DataProvider lo dejamos para que no se rompan las páginas de v0 que aún no migramos */}
                <DataProvider>
                    <AppRoutes />
                </DataProvider>
            </AuthProvider>
        </BrowserRouter>
    )
}

export default App