import { Link } from 'react-router-dom'
import { useProducts } from '../hooks/useProducts'
import { ProductCard } from '../components/product/ProductCard'
import { Button } from '../components/ui/Button'

const CATEGORIES = [
  { key: 'tops', label: '上衣', desc: 'T恤、襯衫、Hoodie' },
  { key: 'bottoms', label: '下著', desc: '牛仔褲、短褲、長褲' },
  { key: 'outerwear', label: '外套', desc: '夾克、大衣、風衣' },
  { key: 'footwear', label: '鞋履', desc: '球鞋、皮鞋' },
  { key: 'accessories', label: '配件', desc: '帽子、包包' },
]

export default function HomePage() {
  const { data, isLoading } = useProducts({ limit: 4, sort: 'createdAt' })

  return (
    <div>
      {/* Hero */}
      <section className="relative text-white overflow-hidden" style={{ minHeight: '85vh' }}>
        <img
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=900&fit=crop"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          onError={(e) => {
            const img = e.target as HTMLImageElement
            img.onerror = null
            img.parentElement!.style.background = '#0a0a0a'
          }}
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative max-w-6xl mx-auto px-4 py-36 md:py-52 flex flex-col justify-end" style={{ minHeight: '85vh' }}>
          <p className="text-xs tracking-[0.3em] uppercase text-neutral-300 mb-4">2024 Collection</p>
          <h1 className="text-5xl md:text-7xl font-bold tracking-normal leading-[1.3] mb-6">
            Style,<br />Simplified.
          </h1>
          <p className="text-lg text-neutral-200 mb-10 max-w-md">
            精選當季服飾，讓穿搭這件事回歸純粹。
          </p>
          <div>
            <Link to="/products">
              <Button size="lg" variant="light">
                瀏覽全部商品
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-neutral-50">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8">商品分類</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.key}
                to={`/products?category=${cat.key}`}
                className="group bg-white border border-neutral-200 p-5 hover:border-black transition-colors"
              >
                <p className="font-semibold text-black">{cat.label}</p>
                <p className="text-xs text-neutral-400 mt-1">{cat.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">最新上架</h2>
            <Link to="/products" className="text-sm underline underline-offset-2 hover:text-neutral-600">
              查看全部
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-neutral-100 aspect-[3/4] mb-3" />
                  <div className="h-3 bg-neutral-100 rounded w-2/3 mb-2" />
                  <div className="h-4 bg-neutral-100 rounded w-full mb-2" />
                  <div className="h-4 bg-neutral-100 rounded w-1/3" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {data?.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Banner */}
      <section className="bg-neutral-100 py-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-3">品質，是我們的承諾</h2>
          <p className="text-neutral-500 mb-8 max-w-lg mx-auto">
            每件商品都經過嚴格品管，使用優質面料製成，讓你每次穿著都感受到細節的差異。
          </p>
          <Link to="/products">
            <Button variant="outline" size="lg">立即選購</Button>
          </Link>
        </div>
      </section>
    </div>
  )
}
