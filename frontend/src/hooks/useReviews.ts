import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/axios'
import type { ReviewInput } from '../schemas'

export function useSubmitReview() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: ReviewInput) => api.post('/reviews', data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['product', vars.productId] })
      qc.invalidateQueries({ queryKey: ['products'] })
    },
  })
}
