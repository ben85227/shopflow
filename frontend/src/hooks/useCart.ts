import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import { useAuthStore } from '../stores/authStore'
import { useLocalCartStore } from '../stores/cartStore'
import type { CartItem } from '../types'

export function useServerCart() {
  const { isAuthenticated } = useAuthStore()
  return useQuery<CartItem[]>({
    queryKey: ['cart'],
    queryFn: async () => {
      const { data } = await api.get('/cart')
      return data.data
    },
    enabled: isAuthenticated,
  })
}

export function useAddToCart() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (vars: { variantId: number; quantity: number }) =>
      api.post('/cart', vars),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}

export function useRemoveFromCart() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (variantId: number) => api.delete(`/cart/${variantId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cart'] }),
  })
}

export function useSyncCart() {
  const qc = useQueryClient()
  const { clearCart } = useLocalCartStore()
  return useMutation({
    mutationFn: (items: { variantId: number; quantity: number }[]) =>
      api.post('/cart/sync', { items }),
    onSuccess: () => {
      clearCart()
      qc.invalidateQueries({ queryKey: ['cart'] })
    },
  })
}
