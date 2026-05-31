import { useState, Fragment } from 'react'
import { Button } from '../components/ui/Button'
import {
  useAdminStats, useAdminOrders, useAdminProducts,
  useUpdateOrderStatus, useUpdateProduct, useCreateProduct,
  type CreateProductData,
} from '../hooks/useAdmin'
import type { Product } from '../types'

type Tab = 'stats' | 'orders' | 'products'

const STATUS_LABELS: Record<string, string> = {
  PENDING: '待處理', PAID: '已付款', SHIPPED: '已出貨',
  DELIVERED: '已送達', CANCELLED: '已取消',
}
const STATUS_OPTIONS = ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED']
const CATEGORIES = ['tops', 'bottoms', 'outerwear', 'footwear', 'accessories']

// ── Stats ──────────────────────────────────────────────────────────────────

function StatsPanel() {
  const { data: stats, isLoading } = useAdminStats()

  if (isLoading) return <div className="animate-pulse h-24 bg-neutral-100 rounded" />

  const cards = [
    { label: '總訂單數', value: stats?.orderCount ?? 0, unit: '筆' },
    { label: '總營收', value: `NT$ ${(stats?.totalRevenue ?? 0).toLocaleString()}`, unit: '' },
    { label: '上架商品', value: stats?.productCount ?? 0, unit: '件' },
    { label: '會員數', value: stats?.userCount ?? 0, unit: '人' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map((c) => (
        <div key={c.label} className="border border-neutral-200 p-5">
          <p className="text-xs text-neutral-400 mb-1">{c.label}</p>
          <p className="text-2xl font-bold">{c.value}<span className="text-sm font-normal text-neutral-400 ml-1">{c.unit}</span></p>
        </div>
      ))}
    </div>
  )
}

// ── Orders ─────────────────────────────────────────────────────────────────

function OrdersPanel() {
  const { data: orders, isLoading } = useAdminOrders()
  const updateStatus = useUpdateOrderStatus()

  if (isLoading) return <div className="animate-pulse space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-neutral-100 rounded" />)}</div>

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-neutral-200 text-left text-xs text-neutral-400 uppercase tracking-wider">
            <th className="pb-3 pr-4">訂單</th>
            <th className="pb-3 pr-4">顧客</th>
            <th className="pb-3 pr-4">商品</th>
            <th className="pb-3 pr-4 text-right">金額</th>
            <th className="pb-3 pr-4">日期</th>
            <th className="pb-3">狀態</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-100">
          {orders?.map((order) => (
            <tr key={order.id} className="hover:bg-neutral-50">
              <td className="py-3 pr-4 font-medium">#{order.id}</td>
              <td className="py-3 pr-4">
                <p>{order.user.name}</p>
                <p className="text-xs text-neutral-400">{order.user.email}</p>
              </td>
              <td className="py-3 pr-4 text-neutral-500 text-xs max-w-[180px]">
                {order.items.map((i) => `${i.productName}×${i.quantity}`).join('、')}
              </td>
              <td className="py-3 pr-4 text-right font-medium">NT$ {order.totalAmount.toLocaleString()}</td>
              <td className="py-3 pr-4 text-neutral-400 whitespace-nowrap">
                {new Date(order.createdAt).toLocaleDateString('zh-TW')}
              </td>
              <td className="py-3">
                <select
                  value={order.status}
                  onChange={(e) => updateStatus.mutate({ id: order.id, status: e.target.value })}
                  className="border border-neutral-200 px-2 py-1 text-xs focus:outline-none focus:border-black"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {orders?.length === 0 && <p className="text-center py-10 text-neutral-400">目前沒有訂單</p>}
    </div>
  )
}

// ── Product Edit Form ──────────────────────────────────────────────────────

function EditProductForm({ product, onClose }: { product: Product; onClose: () => void }) {
  const updateProduct = useUpdateProduct()
  const [name, setName] = useState(product.name)
  const [description, setDescription] = useState(product.description)
  const [basePrice, setBasePrice] = useState(product.basePrice)
  const [images, setImages] = useState(product.images.join('\n'))
  const [error, setError] = useState('')

  const handleSave = async () => {
    setError('')
    try {
      await updateProduct.mutateAsync({
        id: product.id,
        name,
        description,
        basePrice,
        images: images.split('\n').map((s) => s.trim()).filter(Boolean),
      })
      onClose()
    } catch {
      setError('儲存失敗')
    }
  }

  return (
    <div className="mt-3 mb-2 p-4 bg-neutral-50 border border-neutral-200 space-y-3">
      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">商品名稱</label>
          <input value={name} onChange={(e) => setName(e.target.value)}
            className="w-full border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">售價（NT$）</label>
          <input type="number" value={basePrice} onChange={(e) => setBasePrice(Number(e.target.value))}
            className="w-full border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">商品描述</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
          className="w-full border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black resize-none" />
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">圖片網址（每行一個）</label>
        <textarea value={images} onChange={(e) => setImages(e.target.value)} rows={3}
          className="w-full border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black resize-none font-mono text-xs" />
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" loading={updateProduct.isPending} onClick={handleSave}>儲存</Button>
        <Button size="sm" variant="ghost" onClick={onClose}>取消</Button>
      </div>
    </div>
  )
}

// ── Create Product Form ────────────────────────────────────────────────────

function CreateProductForm({ onClose }: { onClose: () => void }) {
  const createProduct = useCreateProduct()
  const [form, setForm] = useState({
    name: '', description: '', basePrice: '', category: 'tops', images: '',
  })
  const [variants, setVariants] = useState([{ uid: 0, size: '', color: '', stock: '10' }])
  const [error, setError] = useState('')
  const nextUid = () => Date.now()

  const setField = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }))

  const addVariant = () => setVariants((v) => [...v, { uid: nextUid(), size: '', color: '', stock: '10' }])
  const removeVariant = (uid: number) => setVariants((v) => v.filter((row) => row.uid !== uid))
  const updateVariant = (uid: number, key: string, value: string) =>
    setVariants((v) => v.map((row) => row.uid === uid ? { ...row, [key]: value } : row))

  const handleCreate = async () => {
    setError('')
    const price = parseInt(form.basePrice)
    if (!form.name || !form.description || isNaN(price) || price <= 0) {
      setError('請填寫所有必填欄位')
      return
    }
    const imgs = form.images.split('\n').map((s) => s.trim()).filter(Boolean)
    if (imgs.length === 0) { setError('至少需要一張圖片'); return }
    const vars = variants.filter((v) => v.size && v.color)
    if (vars.length === 0) { setError('至少需要一個規格'); return }

    try {
      const data: CreateProductData = {
        name: form.name, description: form.description,
        basePrice: price, category: form.category, images: imgs,
        variants: vars.map((v) => ({ size: v.size, color: v.color, stock: parseInt(v.stock) || 0 })),
      }
      await createProduct.mutateAsync(data)
      onClose()
    } catch {
      setError('建立失敗，請再試一次')
    }
  }

  return (
    <div className="mb-6 p-5 border border-neutral-200 bg-neutral-50 space-y-4">
      <h3 className="font-semibold text-sm">新增商品</h3>
      <div className="grid md:grid-cols-3 gap-3">
        <div className="md:col-span-2">
          <label className="block text-xs font-medium mb-1">商品名稱 *</label>
          <input value={form.name} onChange={(e) => setField('name', e.target.value)}
            className="w-full border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">售價（NT$）*</label>
          <input type="number" value={form.basePrice} onChange={(e) => setField('basePrice', e.target.value)}
            className="w-full border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black" />
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium mb-1">分類 *</label>
          <select value={form.category} onChange={(e) => setField('category', e.target.value)}
            className="w-full border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black">
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1">圖片網址（每行一個）*</label>
          <textarea value={form.images} onChange={(e) => setField('images', e.target.value)} rows={2}
            className="w-full border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black resize-none font-mono text-xs" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium mb-1">商品描述 *</label>
        <textarea value={form.description} onChange={(e) => setField('description', e.target.value)} rows={2}
          className="w-full border border-neutral-200 px-3 py-2 text-sm focus:outline-none focus:border-black resize-none" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-medium">規格（尺寸 / 顏色 / 庫存）*</label>
          <button onClick={addVariant} className="text-xs underline hover:text-black">+ 新增規格</button>
        </div>
        <div className="space-y-2">
          {variants.map((v) => (
            <div key={v.uid} className="flex gap-2 items-center">
              <input placeholder="尺寸，如 M" value={v.size} onChange={(e) => updateVariant(v.uid, 'size', e.target.value)}
                className="flex-1 border border-neutral-200 px-2 py-1.5 text-sm focus:outline-none focus:border-black" />
              <input placeholder="顏色，如 Black" value={v.color} onChange={(e) => updateVariant(v.uid, 'color', e.target.value)}
                className="flex-1 border border-neutral-200 px-2 py-1.5 text-sm focus:outline-none focus:border-black" />
              <input type="number" placeholder="庫存" value={v.stock} onChange={(e) => updateVariant(v.uid, 'stock', e.target.value)}
                className="w-20 border border-neutral-200 px-2 py-1.5 text-sm focus:outline-none focus:border-black" />
              {variants.length > 1 && (
                <button onClick={() => removeVariant(v.uid)} className="text-neutral-300 hover:text-red-500 text-lg leading-none">×</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" loading={createProduct.isPending} onClick={handleCreate}>建立商品</Button>
        <Button size="sm" variant="ghost" onClick={onClose}>取消</Button>
      </div>
    </div>
  )
}

// ── Products Panel ─────────────────────────────────────────────────────────

function ProductsPanel() {
  const { data: products, isLoading } = useAdminProducts()
  const updateProduct = useUpdateProduct()
  const [editingId, setEditingId] = useState<number | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  if (isLoading) return <div className="animate-pulse space-y-2">{[...Array(6)].map((_, i) => <div key={i} className="h-12 bg-neutral-100 rounded" />)}</div>

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button size="sm" onClick={() => setShowCreate((v) => !v)}>
          {showCreate ? '取消' : '＋ 新增商品'}
        </Button>
      </div>

      {showCreate && <CreateProductForm onClose={() => setShowCreate(false)} />}

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-xs text-neutral-400 uppercase tracking-wider">
              <th className="pb-3 pr-4">商品</th>
              <th className="pb-3 pr-4">分類</th>
              <th className="pb-3 pr-4 text-right">售價</th>
              <th className="pb-3 pr-4">規格數</th>
              <th className="pb-3 pr-4">狀態</th>
              <th className="pb-3">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {products?.map((product) => (
              <Fragment key={product.id}>
                <tr className={`hover:bg-neutral-50 ${!product.isActive ? 'opacity-50' : ''}`}>
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <img src={product.images[0]} alt="" className="w-10 h-10 object-cover bg-neutral-100 flex-shrink-0"
                        onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/40x40/f5f5f5/999?text=?' }} />
                      <span className="font-medium">{product.name}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-neutral-500">{product.category}</td>
                  <td className="py-3 pr-4 text-right">NT$ {product.basePrice.toLocaleString()}</td>
                  <td className="py-3 pr-4 text-neutral-500">{product.variants?.length ?? 0}</td>
                  <td className="py-3 pr-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${product.isActive ? 'bg-green-100 text-green-700' : 'bg-neutral-100 text-neutral-500'}`}>
                      {product.isActive ? '上架' : '下架'}
                    </span>
                  </td>
                  <td className="py-3">
                    <div className="flex gap-3">
                      <button onClick={() => setEditingId(editingId === product.id ? null : product.id)}
                        className="text-xs underline hover:text-black">
                        {editingId === product.id ? '收起' : '編輯'}
                      </button>
                      <button
                        onClick={() => updateProduct.mutate({ id: product.id, isActive: !product.isActive })}
                        className="text-xs underline hover:text-black">
                        {product.isActive ? '下架' : '上架'}
                      </button>
                    </div>
                  </td>
                </tr>
                {editingId === product.id && (
                  <tr>
                    <td colSpan={6} className="pb-2">
                      <EditProductForm product={product} onClose={() => setEditingId(null)} />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('stats')

  const tabs: { key: Tab; label: string }[] = [
    { key: 'stats', label: '總覽' },
    { key: 'orders', label: '訂單管理' },
    { key: 'products', label: '商品管理' },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">後台管理</h1>
      </div>

      <div className="flex gap-1 border-b border-neutral-200 mb-8">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
              tab === t.key ? 'border-black text-black' : 'border-transparent text-neutral-400 hover:text-black'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'stats' && <StatsPanel />}
      {tab === 'orders' && <OrdersPanel />}
      {tab === 'products' && <ProductsPanel />}
    </div>
  )
}
