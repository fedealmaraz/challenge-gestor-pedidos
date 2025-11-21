import React, { createContext, useContext, useState, useEffect } from 'react'

export interface Product {
	id: string
	name: string
	description: string
	price: number
	stock: number
	category: string
}

export interface Client {
	id: string
	name: string
	email: string
	phone: string
	address: string
}

export interface OrderItem {
	productId: string
	productName: string
	quantity: number
	price: number
}

export interface Order {
	id: string
	clientId: string
	clientName: string
	items: OrderItem[]
	total: number
	status: 'pending' | 'processing' | 'completed' | 'cancelled'
	createdAt: string
}

interface DataContextType {
	products: Product[]
	clients: Client[]
	orders: Order[]
	addProduct: (product: Omit<Product, 'id'>) => void
	updateProduct: (id: string, product: Partial<Product>) => void
	deleteProduct: (id: string) => void
	addClient: (client: Omit<Client, 'id'>) => void
	updateClient: (id: string, client: Partial<Client>) => void
	deleteClient: (id: string) => void
	addOrder: (order: Omit<Order, 'id' | 'createdAt'>) => void
	updateOrder: (id: string, order: Partial<Order>) => void
	deleteOrder: (id: string) => void
}

const DataContext = createContext<DataContextType | undefined>(undefined)

// Mock initial data
const initialProducts: Product[] = [
	{ id: '1', name: 'Laptop Pro', description: 'High performance laptop', price: 1299.99, stock: 15, category: 'Electronics' },
	{ id: '2', name: 'Wireless Mouse', description: 'Ergonomic mouse', price: 29.99, stock: 50, category: 'Accessories' },
	{ id: '3', name: 'Monitor 4K', description: '27 inch 4K display', price: 399.99, stock: 10, category: 'Electronics' },
]

const initialClients: Client[] = [
	{ id: '1', name: 'Empresa ABC', email: 'contacto@abc.com', phone: '123-456-7890', address: 'Calle Principal 123' },
	{ id: '2', name: 'Juan Pérez', email: 'juan@email.com', phone: '098-765-4321', address: 'Av. Libertador 456' },
]

const initialOrders: Order[] = []

export function DataProvider({ children }: { children: React.ReactNode }) {
	const [products, setProducts] = useState<Product[]>(initialProducts)
	const [clients, setClients] = useState<Client[]>(initialClients)
	const [orders, setOrders] = useState<Order[]>(initialOrders)

	// Load from localStorage on mount
	useEffect(() => {
		const storedProducts = localStorage.getItem('products')
		const storedClients = localStorage.getItem('clients')
		const storedOrders = localStorage.getItem('orders')
		if (storedProducts) setProducts(JSON.parse(storedProducts))
		if (storedClients) setClients(JSON.parse(storedClients))
		if (storedOrders) setOrders(JSON.parse(storedOrders))
	}, [])

	// Save to localStorage on change
	useEffect(() => {
		localStorage.setItem('products', JSON.stringify(products))
	}, [products])

	useEffect(() => {
		localStorage.setItem('clients', JSON.stringify(clients))
	}, [clients])

	useEffect(() => {
		localStorage.setItem('orders', JSON.stringify(orders))
	}, [orders])

	const addProduct = (product: Omit<Product, 'id'>) => {
		const newProduct = { ...product, id: Math.random().toString(36).substr(2, 9) }
		setProducts([...products, newProduct])
	}

	const updateProduct = (id: string, updatedProduct: Partial<Product>) => {
		setProducts(products.map(p => p.id === id ? { ...p, ...updatedProduct } : p))
	}

	const deleteProduct = (id: string) => {
		setProducts(products.filter(p => p.id !== id))
	}

	const addClient = (client: Omit<Client, 'id'>) => {
		const newClient = { ...client, id: Math.random().toString(36).substr(2, 9) }
		setClients([...clients, newClient])
	}

	const updateClient = (id: string, updatedClient: Partial<Client>) => {
		setClients(clients.map(c => c.id === id ? { ...c, ...updatedClient } : c))
	}

	const deleteClient = (id: string) => {
		setClients(clients.filter(c => c.id !== id))
	}

	const addOrder = (order: Omit<Order, 'id' | 'createdAt'>) => {
		const newOrder: Order = {
			...order,
			id: Math.random().toString(36).substr(2, 9),
			createdAt: new Date().toISOString(),
		}
		setOrders([...orders, newOrder])
	}

	const updateOrder = (id: string, updatedOrder: Partial<Order>) => {
		setOrders(orders.map(o => o.id === id ? { ...o, ...updatedOrder } : o))
	}

	const deleteOrder = (id: string) => {
		setOrders(orders.filter(o => o.id !== id))
	}

	return (
		<DataContext.Provider value={{ 
			products, clients, orders,
			addProduct, updateProduct, deleteProduct,
			addClient, updateClient, deleteClient,
			addOrder, updateOrder, deleteOrder
		}}>
			{children}
		</DataContext.Provider>
	)
}

export function useData() {
	const context = useContext(DataContext)
	if (context === undefined) {
		throw new Error('useData must be used within a DataProvider')
	}
	return context
}

