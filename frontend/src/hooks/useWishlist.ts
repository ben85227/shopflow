import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import { useAuthStore } from '../stores/authStore'
import type { WishlistItem } from '../types'

export function useWishlist() {
  const { isAuthenticated } = useAuthStore()
  return useQuery<WishlistItem[]>({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const { data } = await api.get('/wishlist')
      return data.data
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
  })
}

export function useWishlistIds() {
  const { isAuthenticated } = useAuthStore()
  return useQuery({
    queryKey: ['wishlist'],
    queryFn: async () => {
      const { data } = await api.get('/wishlist')
      return data.data as WishlistItem[]
    },
    select: (data) => data.map((item) => item.productId),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5,
  })
}

export function useToggleWishlist() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, isWishlisted }: { productId: number; isWishlisted: boolean }) =>
      isWishlisted
        ? api.delete(`/wishlist/${productId}`)
        : api.post(`/wishlist/${productId}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['wishlist'] }),
  })
}
