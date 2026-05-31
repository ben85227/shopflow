import { useQuery } from '@tanstack/react-query'
import api from '../lib/axios'
import type { Product, ProductsResponse } from '../types'

interface ProductFilters {
  category?: string
  search?: string
  sort?: string
  page?: number
  limit?: number
  minPrice?: number
  maxPrice?: number
}

export function useProducts(filters: ProductFilters = {}) {
  return useQuery<ProductsResponse>({
    queryKey: ['products', filters],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (filters.category && filters.category !== 'all') params.set('category', filters.category)
      if (filters.search) params.set('search', filters.search)
      if (filters.sort) params.set('sort', filters.sort)
      if (filters.page) params.set('page', String(filters.page))
      if (filters.limit) params.set('limit', String(filters.limit))
      if (filters.minPrice) params.set('minPrice', String(filters.minPrice))
      if (filters.maxPrice) params.set('maxPrice', String(filters.maxPrice))

      const { data } = await api.get(`/products?${params}`)
      return data.data
    },
  })
}

export function useProduct(id: number) {
  return useQuery<Product>({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data } = await api.get(`/products/${id}`)
      return data.data
    },
    enabled: !!id,
  })
}
