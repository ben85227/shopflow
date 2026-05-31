import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import type { Product, Order, OrderItem } from '../types'

export interface AdminOrder extends Order {
  user: { name: string; email: string }
  items: OrderItem[]
}

export interface AdminStats {
  orderCount: number
  productCount: number
  totalRevenue: number
  userCount: number
}

export interface CreateProductData {
  name: string
  description: string
  basePrice: number
  category: string
  images: string[]
  variants: { size: string; color: string; stock: number }[]
}

export function useAdminStats() {
  return useQuery<AdminStats>({
    queryKey: ['admin', 'stats'],
    queryFn: async () => {
      const { data } = await api.get('/admin/stats')
      return data.data
    },
    staleTime: 1000 * 60,
  })
}

export function useAdminOrders() {
  return useQuery<AdminOrder[]>({
    queryKey: ['admin', 'orders'],
    queryFn: async () => {
      const { data } = await api.get('/admin/orders')
      return data.data
    },
    staleTime: 1000 * 30,
  })
}

export function useAdminProducts() {
  return useQuery<Product[]>({
    queryKey: ['admin', 'products'],
    queryFn: async () => {
      const { data } = await api.get('/admin/products')
      return data.data
    },
    staleTime: 1000 * 60,
  })
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      api.patch(`/admin/orders/${id}/status`, { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'orders'] })
      qc.invalidateQueries({ queryKey: ['orders'] })
    },
  })
}

export function useUpdateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }: { id: number } & Partial<Product>) =>
      api.patch(`/admin/products/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'products'] })
      qc.invalidateQueries({ queryKey: ['products'] })
    },
  })
}

export function useCreateProduct() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateProductData) => api.post('/admin/products', data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'products'] })
      qc.invalidateQueries({ queryKey: ['products'] })
    },
  })
}
