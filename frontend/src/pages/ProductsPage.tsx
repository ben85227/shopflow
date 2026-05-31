import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'
import { ProductCard } from '../components/product/ProductCard'
import { Button } from '../components/ui/Button'

const CATEGORIES = [
  { key: 'all', label: '全部' },
  { key: 'tops', label: '上衣' },
  { key: 'bottoms', label: '下著' },
  { key: 'outerwear', label: '外套' },
  { key: 'footwear', label: '鞋履' },
  { key: 'accessories', label: '配件' },
]

const SORTS = [
  { value: 'createdAt', label: '最新上架' },
  { value: 'price_asc', label: '價格低到高' },
  { value: 'price_desc', label: '價格高到低' },
]

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [debouncedMin, setDebouncedMin] = useState('')
  const [debouncedMax, setDebouncedMax] = useState('')

  const category = searchParams.get('category') || 'all'
  const sort = searchParams.get('sort') || 'createdAt'
  const page = parseInt(searchParams.get('page') || '1')

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedMin(minPrice); setDebouncedMax(maxPrice) }, 500)
    return () => clearTimeout(t)
  }, [minPrice, maxPrice])

  // 搜尋或價格篩選改變時重置到第 1 頁
  useEffect(() => {
    if (page > 1) {
      const next = new URLSearchParams(searchParams)
      next.set('page', '1')
      setSearchParams(next, { replace: true })
    }
  }, [debouncedSearch, debouncedMin, debouncedMax])

  const { data, isLoading } = useProducts({
    category,
    search: debouncedSearch,
    sort,
    page,
    limit: 12,
    minPrice: debouncedMin ? Number(debouncedMin) : undefined,
    maxPrice: debouncedMax ? Number(debouncedMax) : undefined,
  })

  const hasPriceFilter = !!debouncedMin || !!debouncedMax

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams)
    next.set(key, value)
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-8">所有商品</h1>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              onClick={() => setParam('category', cat.key)}
              className={`px-4 py-2 text-sm border transition-colors ${
                category === cat.key
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-neutral-600 border-neutral-200 hover:border-black'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 md:ml-auto items-center">
          {/* 價格區間 */}
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              placeholder="最低價"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black w-24"
            />
            <span className="text-neutral-300 text-sm">—</span>
            <input
              type="number"
              placeholder="最高價"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black w-24"
            />
            {hasPriceFilter && (
              <button
                onClick={() => { setMinPrice(''); setMaxPrice('') }}
                className="text-xs text-neutral-400 hover:text-black underline whitespace-nowrap"
              >
                清除
              </button>
            )}
          </div>

          <input
            type="text"
            placeholder="搜尋商品..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black w-40"
          />
          <select
            value={sort}
            onChange={(e) => setParam('sort', e.target.value)}
            className="border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black"
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-neutral-100 aspect-[3/4] mb-3" />
              <div className="h-3 bg-neutral-100 rounded w-2/3 mb-2" />
              <div className="h-4 bg-neutral-100 rounded mb-2" />
              <div className="h-4 bg-neutral-100 rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : data?.products.length === 0 ? (
        <div className="text-center py-20 text-neutral-400">
          <p className="text-lg mb-2">找不到符合條件的商品</p>
          <button onClick={() => setSearch('')} className="text-sm underline">清除搜尋</button>
        </div>
      ) : (
        <>
          <p className="text-sm text-neutral-400 mb-4">共 {data?.total} 件商品</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {data?.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setParam('page', String(page - 1))}
              >
                上一頁
              </Button>
              <span className="text-sm text-neutral-500">
                {page} / {data.totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= data.totalPages}
                onClick={() => setParam('page', String(page + 1))}
              >
                下一頁
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
