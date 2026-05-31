import { Link } from 'react-router-dom'
import type { Product } from '../../types'
import { StarRating } from '../ui/StarRating'
import { useAuthStore } from '../../stores/authStore'
import { useWishlistIds, useToggleWishlist } from '../../hooks/useWishlist'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const inStock = product.variants?.some((v) => v.stock > 0)
  const { isAuthenticated } = useAuthStore()
  const { data: wishlistIds } = useWishlistIds()
  const toggleWishlist = useToggleWishlist()

  const isWishlisted = wishlistIds?.includes(product.id) ?? false

  return (
    <Link to={`/products/${product.id}`} className="group block">
      <div className="relative overflow-hidden bg-neutral-50 aspect-[3/4]">
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            const img = e.target as HTMLImageElement
            img.onerror = null
            img.src = 'https://placehold.co/600x750/f5f5f5/999999?text=No+Image'
          }}
        />
        {!inStock && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
            <span className="text-sm font-medium text-neutral-500">已售完</span>
          </div>
        )}
        {isAuthenticated && (
          <button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              toggleWishlist.mutate({ productId: product.id, isWishlisted })
            }}
            className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center bg-white/80 hover:bg-white rounded-full transition-colors shadow-sm"
            aria-label={isWishlisted ? '從收藏移除' : '加入收藏'}
          >
            <span className={`text-base leading-none ${isWishlisted ? 'text-red-500' : 'text-neutral-300'}`}>
              {isWishlisted ? '♥' : '♡'}
            </span>
          </button>
        )}
      </div>

      <div className="mt-3 space-y-1">
        <p className="text-xs text-neutral-400 uppercase tracking-wider">{product.category}</p>
        <h3 className="text-sm font-medium text-black group-hover:underline underline-offset-2 leading-snug">
          {product.name}
        </h3>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">NT$ {product.basePrice.toLocaleString()}</span>
          {product.avgRating && <StarRating rating={product.avgRating} />}
        </div>
      </div>
    </Link>
  )
}
