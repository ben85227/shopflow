import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface RecentProduct {
  id: number
  name: string
  image: string
  price: number
  category: string
}

interface RecentlyViewedState {
  products: RecentProduct[]
  addProduct: (product: RecentProduct) => void
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      products: [],
      addProduct: (product) =>
        set((state) => {
          const filtered = state.products.filter((p) => p.id !== product.id)
          return { products: [product, ...filtered].slice(0, 8) }
        }),
    }),
    { name: 'shopflow-recently-viewed' }
  )
)
