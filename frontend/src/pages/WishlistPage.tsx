import { Link } from 'react-router-dom'
import { useWishlist, useToggleWishlist } from '../hooks/useWishlist'
import { ProductCard } from '../components/product/ProductCard'
import { Button } from '../components/ui/Button'

export default function WishlistPage() {
  const { data: wishlist, isLoading } = useWishlist()
  const toggleWishlist = useToggleWishlist()

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i}>
              <div className="bg-neutral-100 aspect-[3/4] mb-3" />
              <div className="h-3 bg-neutral-100 rounded w-2/3 mb-2" />
              <div className="h-4 bg-neutral-100 rounded mb-2" />
              <div className="h-4 bg-neutral-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">收藏清單</h1>
        {wishlist && wishlist.length > 0 && (
          <p className="text-sm text-neutral-400">{wishlist.length} 件商品</p>
        )}
      </div>

      {!wishlist || wishlist.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-neutral-400 mb-6">收藏清單是空的</p>
          <Link to="/products"><Button variant="outline">去逛逛</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {wishlist.map(({ product }) => (
            <div key={product.id} className="relative group/card">
              <ProductCard product={product} />
              <button
                onClick={() => toggleWishlist.mutate({ productId: product.id, isWishlisted: true })}
                className="absolute top-2 left-2 px-2 py-1 bg-white/90 text-xs text-neutral-500 hover:text-red-500 hover:bg-white rounded transition-colors opacity-0 group-hover/card:opacity-100"
              >
                移除
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
