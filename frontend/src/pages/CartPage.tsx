import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore'
import { useLocalCartStore } from '../stores/cartStore'
import { useServerCart, useRemoveFromCart, useAddToCart } from '../hooks/useCart'
import { Button } from '../components/ui/Button'

interface CartRowItem {
  key: string
  variantId: number
  image: string
  name: string
  spec: string
  price: number
  quantity: number
  productId?: number
}

interface CartItemRowProps {
  item: CartRowItem
  onIncrease: () => void
  onDecrease: () => void
  onRemove: () => void
}

function CartItemRow({ item, onIncrease, onDecrease, onRemove }: CartItemRowProps) {
  const img = (
    <img
      src={item.image}
      alt={item.name}
      className="w-24 h-24 object-cover bg-neutral-50 flex-shrink-0"
      onError={(e) => {
        const el = e.target as HTMLImageElement
        el.onerror = null
        el.src = 'https://placehold.co/96x96/f5f5f5/999999?text=?'
      }}
    />
  )

  return (
    <div className="flex gap-4 py-4 border-b border-neutral-100">
      {item.productId ? (
        <Link to={`/products/${item.productId}`} className="flex-shrink-0">{img}</Link>
      ) : img}

      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{item.name}</p>
        <p className="text-xs text-neutral-400 mt-0.5">{item.spec}</p>
        <p className="text-sm font-semibold mt-1">NT$ {item.price.toLocaleString()}</p>
        <div className="flex items-center gap-3 mt-2">
          <div className="flex border border-neutral-200">
            <button onClick={onDecrease} className="w-7 h-7 flex items-center justify-center text-sm hover:bg-neutral-50">−</button>
            <span className="w-8 h-7 flex items-center justify-center text-sm">{item.quantity}</span>
            <button onClick={onIncrease} className="w-7 h-7 flex items-center justify-center text-sm hover:bg-neutral-50">+</button>
          </div>
          <button onClick={onRemove} className="text-xs text-neutral-400 hover:text-red-500 transition-colors">移除</button>
        </div>
      </div>

      <div className="text-sm font-semibold text-right">
        NT$ {(item.price * item.quantity).toLocaleString()}
      </div>
    </div>
  )
}

function EmptyCart() {
  return (
    <div className="text-center py-20">
      <p className="text-neutral-400 mb-6">購物車是空的</p>
      <Link to="/products"><Button variant="outline">繼續購物</Button></Link>
    </div>
  )
}

export default function CartPage() {
  const { isAuthenticated } = useAuthStore()
  const localCart = useLocalCartStore()
  const { data: serverCart, isLoading } = useServerCart()
  const removeFromCart = useRemoveFromCart()
  const updateCart = useAddToCart()
  const navigate = useNavigate()

  const serverItems = useMemo<CartRowItem[]>(
    () =>
      (serverCart ?? []).map((i) => ({
        key: String(i.id),
        variantId: i.variantId,
        image: i.variant.product.images[0],
        name: i.variant.product.name,
        spec: `${i.variant.color} / ${i.variant.size}`,
        price: i.variant.product.basePrice,
        quantity: i.quantity,
        productId: i.variant.product.id,
      })),
    [serverCart]
  )

  const localItems = useMemo<CartRowItem[]>(
    () =>
      localCart.items.map((i) => ({
        key: String(i.variantId),
        variantId: i.variantId,
        image: i.productImage,
        name: i.productName,
        spec: `${i.color} / ${i.size}`,
        price: i.price,
        quantity: i.quantity,
      })),
    [localCart.items]
  )

  const serverTotal = useMemo(
    () => serverItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [serverItems]
  )

  const localTotal = useMemo(
    () => localItems.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [localItems]
  )

  if (isAuthenticated) {
    if (isLoading) {
      return (
        <div className="max-w-4xl mx-auto px-4 py-10">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex gap-4 py-4">
                <div className="w-24 h-24 bg-neutral-100 flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-neutral-100 rounded w-1/2" />
                  <div className="h-4 bg-neutral-100 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }

    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold mb-8">購物車</h1>
        {serverItems.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-4">
              {serverItems.map((item) => (
                <CartItemRow
                  key={item.key}
                  item={item}
                  onDecrease={() => updateCart.mutate({ variantId: item.variantId, quantity: Math.max(1, item.quantity - 1) })}
                  onIncrease={() => updateCart.mutate({ variantId: item.variantId, quantity: Math.min(10, item.quantity + 1) })}
                  onRemove={() => removeFromCart.mutate(item.variantId)}
                />
              ))}
            </div>
            <OrderSummary total={serverTotal}>
              <Button className="w-full" size="lg" onClick={() => navigate('/checkout')}>前往結帳</Button>
            </OrderSummary>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-8">購物車</h1>
      {localItems.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-4">
            {localItems.map((item) => (
              <CartItemRow
                key={item.key}
                item={item}
                onDecrease={() => localCart.updateQuantity(item.variantId, Math.max(1, item.quantity - 1))}
                onIncrease={() => localCart.updateQuantity(item.variantId, Math.min(10, item.quantity + 1))}
                onRemove={() => localCart.removeItem(item.variantId)}
              />
            ))}
          </div>
          <OrderSummary total={localTotal}>
            <Link to="/login" className="block">
              <Button className="w-full" size="lg">登入以結帳</Button>
            </Link>
            <p className="text-xs text-neutral-400 text-center mt-3">登入後購物車商品將自動保留</p>
          </OrderSummary>
        </div>
      )}
    </div>
  )
}

function OrderSummary({ total, children }: { total: number; children: React.ReactNode }) {
  return (
    <div className="bg-neutral-50 p-6 h-fit">
      <h2 className="font-semibold mb-4">訂單摘要</h2>
      <div className="flex justify-between text-sm mb-2">
        <span className="text-neutral-500">商品小計</span>
        <span>NT$ {total.toLocaleString()}</span>
      </div>
      <div className="flex justify-between text-sm mb-4">
        <span className="text-neutral-500">運費</span>
        <span className="text-green-600">免費</span>
      </div>
      <div className="border-t border-neutral-200 pt-4 flex justify-between font-semibold mb-6">
        <span>總計</span>
        <span>NT$ {total.toLocaleString()}</span>
      </div>
      {children}
    </div>
  )
}
