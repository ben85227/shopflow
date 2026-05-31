import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useProduct, useProducts } from '../hooks/useProducts'
import { useAddToCart } from '../hooks/useCart'
import { useSubmitReview } from '../hooks/useReviews'
import { useWishlistIds, useToggleWishlist } from '../hooks/useWishlist'
import { useAuthStore } from '../stores/authStore'
import { useLocalCartStore } from '../stores/cartStore'
import { useRecentlyViewedStore } from '../stores/recentlyViewedStore'
import { Button } from '../components/ui/Button'
import { StarRating } from '../components/ui/StarRating'
import { Lightbox } from '../components/ui/Lightbox'
import { ProductCard } from '../components/product/ProductCard'

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: product, isLoading } = useProduct(Number(id))
  const { isAuthenticated } = useAuthStore()
  const addToCartServer = useAddToCart()
  const { addItem } = useLocalCartStore()

  const submitReview = useSubmitReview()
  const { data: wishlistIds } = useWishlistIds()
  const toggleWishlist = useToggleWishlist()
  const { products: recentProducts, addProduct } = useRecentlyViewedStore()

  const [selectedImage, setSelectedImage] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')

  const [reviewRating, setReviewRating] = useState(0)
  const [reviewHover, setReviewHover] = useState(0)
  const [reviewContent, setReviewContent] = useState('')
  const [reviewError, setReviewError] = useState('')
  const [reviewDone, setReviewDone] = useState(false)

  useEffect(() => {
    setSelectedColor('')
    setSelectedSize('')
    setQuantity(1)
    setMessage('')
    setSelectedImage(0)
    setLightboxIndex(null)
    setReviewRating(0)
    setReviewHover(0)
    setReviewContent('')
    setReviewError('')
    setReviewDone(false)
  }, [id])

  useEffect(() => {
    if (product) {
      addProduct({
        id: product.id,
        name: product.name,
        image: product.images[0],
        price: product.basePrice,
        category: product.category,
      })
    }
  }, [product?.id])

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid md:grid-cols-2 gap-12 animate-pulse">
          <div className="bg-neutral-100 aspect-square" />
          <div className="space-y-4">
            <div className="h-6 bg-neutral-100 rounded w-1/2" />
            <div className="h-8 bg-neutral-100 rounded w-2/3" />
            <div className="h-6 bg-neutral-100 rounded w-1/4" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) return <div className="text-center py-20">商品不存在</div>

  const isWishlisted = wishlistIds?.includes(product.id) ?? false

  const colors = [...new Set(product.variants.map((v) => v.color))]
  const sizes = [...new Set(
    product.variants.filter((v) => !selectedColor || v.color === selectedColor).map((v) => v.size)
  )]

  const selectedVariant = product.variants.find(
    (v) => v.size === selectedSize && v.color === selectedColor
  )

  const recentOthers = recentProducts
    .filter((p, i, arr) => p.id !== product.id && arr.findIndex((x) => x.id === p.id) === i)
    .slice(0, 4)

  const handleAddToCart = async () => {
    if (!selectedSize || !selectedColor) {
      setMessage('請選擇尺寸和顏色')
      setTimeout(() => setMessage(''), 2500)
      return
    }
    if (!selectedVariant || selectedVariant.stock < quantity) {
      setMessage('庫存不足')
      setTimeout(() => setMessage(''), 2500)
      return
    }

    try {
      if (isAuthenticated) {
        await addToCartServer.mutateAsync({ variantId: selectedVariant.id, quantity })
      } else {
        addItem({
          variantId: selectedVariant.id,
          quantity,
          productName: product.name,
          productImage: product.images[0],
          price: product.basePrice,
          size: selectedSize,
          color: selectedColor,
        })
      }
      setMessage('已加入購物車！')
    } catch {
      setMessage('加入失敗，請稍後再試')
    }
    setTimeout(() => setMessage(''), 2000)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid md:grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <div
            className="aspect-square overflow-hidden bg-neutral-50 mb-3 cursor-zoom-in"
            onClick={() => setLightboxIndex(selectedImage)}
          >
            <img
              src={product.images[selectedImage]}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                const img = e.target as HTMLImageElement
                img.onerror = null
                img.src = 'https://placehold.co/600x600/f5f5f5/999999?text=No+Image'
              }}
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`w-16 h-16 overflow-hidden border-2 transition-colors ${
                    selectedImage === i ? 'border-black' : 'border-transparent'
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement
                      img.onerror = null
                      img.src = 'https://placehold.co/64x64/f5f5f5/999999?text=?'
                    }}
                  />
                </button>
              ))}
            </div>
          )}
          {lightboxIndex !== null && (
            <Lightbox
              images={product.images}
              initialIndex={lightboxIndex}
              onClose={() => setLightboxIndex(null)}
            />
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-xs text-neutral-400 uppercase tracking-wider mb-2">{product.category}</p>
          <div className="flex items-start justify-between gap-3 mb-2">
            <h1 className="text-2xl font-bold">{product.name}</h1>
            {isAuthenticated && (
              <button
                onClick={() => toggleWishlist.mutate({ productId: product.id, isWishlisted })}
                className="flex-shrink-0 mt-1 text-2xl leading-none hover:scale-110 transition-transform"
                aria-label={isWishlisted ? '從收藏移除' : '加入收藏'}
              >
                <span className={isWishlisted ? 'text-red-500' : 'text-neutral-300'}>
                  {isWishlisted ? '♥' : '♡'}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 mb-4">
            <span className="text-2xl font-semibold">NT$ {product.basePrice.toLocaleString()}</span>
            {product.avgRating && (
              <div className="flex items-center gap-1">
                <StarRating rating={product.avgRating} size="md" />
                <span className="text-sm text-neutral-400">({product.reviewCount} 評論)</span>
              </div>
            )}
          </div>

          <p className="text-neutral-600 leading-relaxed mb-6">{product.description}</p>

          {/* Color */}
          <div className="mb-4">
            <p className="text-sm font-medium mb-2">顏色{selectedColor && `：${selectedColor}`}</p>
            <div className="flex flex-wrap gap-2">
              {colors.map((color) => (
                <button
                  key={color}
                  onClick={() => { setSelectedColor(color); setSelectedSize(''); setMessage('') }}
                  className={`px-4 py-2 text-sm border transition-colors ${
                    selectedColor === color
                      ? 'bg-black text-white border-black'
                      : 'border-neutral-200 hover:border-black'
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div className="mb-6">
            <p className="text-sm font-medium mb-2">尺寸{selectedSize && `：${selectedSize}`}</p>
            <div className="flex flex-wrap gap-2">
              {sizes.map((size) => {
                const variant = product.variants.find(
                  (v) => v.size === size && v.color === selectedColor
                )
                const outOfStock = variant ? variant.stock === 0 : false
                return (
                  <button
                    key={size}
                    onClick={() => { if (!outOfStock) { setSelectedSize(size); setMessage('') } }}
                    disabled={outOfStock}
                    className={`w-12 h-12 text-sm border transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                      selectedSize === size
                        ? 'bg-black text-white border-black'
                        : 'border-neutral-200 hover:border-black'
                    }`}
                  >
                    {size}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Stock info */}
          {selectedVariant && (
            <p className="text-sm text-neutral-500 mb-4">
              剩餘庫存：{selectedVariant.stock} 件
            </p>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-3 mb-6">
            <p className="text-sm font-medium">數量</p>
            <div className="flex border border-neutral-200">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="w-9 h-9 flex items-center justify-center hover:bg-neutral-50 transition-colors"
              >−</button>
              <span className="w-10 h-9 flex items-center justify-center text-sm">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="w-9 h-9 flex items-center justify-center hover:bg-neutral-50 transition-colors"
              >+</button>
            </div>
          </div>

          {message && (
            <p className={`text-sm mb-3 ${message.includes('加入') ? 'text-green-600' : 'text-red-500'}`}>
              {message}
            </p>
          )}

          <Button
            size="lg"
            className="w-full"
            onClick={handleAddToCart}
            loading={addToCartServer.isPending}
          >
            加入購物車
          </Button>
        </div>
      </div>

      {/* Related products */}
      <RelatedProducts category={product.category} currentId={product.id} />

      {/* Reviews */}
      <div className="mt-16 border-t border-neutral-200 pt-12">
        <h2 className="text-xl font-bold mb-8">顧客評論</h2>

        {/* Write review */}
        <div className="mb-10 pb-10 border-b border-neutral-100">
          <h3 className="text-sm font-semibold mb-4">撰寫評論</h3>
          {!isAuthenticated ? (
            <p className="text-sm text-neutral-400">
              <Link to="/login" className="underline hover:text-black">登入</Link>後才能撰寫評論
            </p>
          ) : reviewDone ? (
            <p className="text-sm text-green-600">感謝您的評論！</p>
          ) : (
            <div className="space-y-4 max-w-lg">
              <div>
                <p className="text-sm text-neutral-500 mb-2">評分</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      onMouseEnter={() => setReviewHover(star)}
                      onMouseLeave={() => setReviewHover(0)}
                      className={`text-2xl transition-colors ${
                        star <= (reviewHover || reviewRating) ? 'text-yellow-400' : 'text-neutral-200'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <textarea
                  value={reviewContent}
                  onChange={(e) => setReviewContent(e.target.value)}
                  placeholder="分享你對這件商品的想法…（至少 5 個字）"
                  rows={4}
                  className="w-full border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-black resize-none"
                />
                <p className="text-xs text-neutral-400 text-right mt-1">{reviewContent.length} / 500</p>
              </div>
              {reviewError && <p className="text-sm text-red-500">{reviewError}</p>}
              <Button
                loading={submitReview.isPending}
                onClick={async () => {
                  setReviewError('')
                  if (reviewRating === 0) { setReviewError('請選擇星等'); return }
                  if (reviewContent.length < 5) { setReviewError('評論至少 5 個字'); return }
                  try {
                    await submitReview.mutateAsync({ productId: product.id, rating: reviewRating, content: reviewContent })
                    setReviewDone(true)
                  } catch (err: unknown) {
                    const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
                    setReviewError(msg || '送出失敗，請稍後再試')
                  }
                }}
              >
                送出評論
              </Button>
            </div>
          )}
        </div>

        {/* Reviews list */}
        {product.reviews && product.reviews.length > 0 ? (
          <div className="space-y-6">
            {product.reviews.map((review) => (
              <div key={review.id} className="border-b border-neutral-100 pb-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className="font-medium text-sm">{review.user.name}</span>
                  <StarRating rating={review.rating} />
                  <span className="text-xs text-neutral-400">
                    {new Date(review.createdAt).toLocaleDateString('zh-TW')}
                  </span>
                </div>
                <p className="text-sm text-neutral-600">{review.content}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-neutral-400">還沒有評論，成為第一個吧！</p>
        )}
      </div>

      {/* Recently viewed */}
      {recentOthers.length > 0 && (
        <div className="mt-16 border-t border-neutral-200 pt-12">
          <h2 className="text-xl font-bold mb-6">最近瀏覽</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {recentOthers.slice(0, 4).map((recent) => (
              <Link key={recent.id} to={`/products/${recent.id}`} className="group block">
                <div className="relative overflow-hidden bg-neutral-50 aspect-[3/4]">
                  <img
                    src={recent.image}
                    alt={recent.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement
                      img.onerror = null
                      img.src = 'https://placehold.co/600x750/f5f5f5/999999?text=No+Image'
                    }}
                  />
                </div>
                <div className="mt-3 space-y-1">
                  <p className="text-xs text-neutral-400 uppercase tracking-wider">{recent.category}</p>
                  <p className="text-sm font-medium text-black group-hover:underline underline-offset-2 leading-snug">{recent.name}</p>
                  <p className="text-sm font-semibold">NT$ {recent.price.toLocaleString()}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function RelatedProducts({ category, currentId }: { category: string; currentId: number }) {
  const { data } = useProducts({ category, limit: 5 })
  const related = data?.products.filter((p) => p.id !== currentId).slice(0, 4) ?? []

  if (related.length === 0) return null

  return (
    <div className="mt-16 border-t border-neutral-200 pt-12">
      <h2 className="text-xl font-bold mb-6">同系列商品</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {related.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}
