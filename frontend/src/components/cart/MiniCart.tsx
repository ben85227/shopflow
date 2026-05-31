import { useRef, useEffect } from 'react'
import type { RefObject } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../../stores/authStore'
import { useLocalCartStore } from '../../stores/cartStore'
import { useServerCart } from '../../hooks/useCart'
import { Button } from '../ui/Button'

interface MiniCartProps {
  onClose: () => void
  toggleRef?: RefObject<HTMLElement | null>
}

export function MiniCart({ onClose, toggleRef }: MiniCartProps) {
  const { isAuthenticated } = useAuthStore()
  const localCart = useLocalCartStore()
  const { data: serverCart } = useServerCart()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node
      if (ref.current?.contains(target)) return
      if (toggleRef?.current?.contains(target)) return
      onClose()
    }
    const timer = setTimeout(() => document.addEventListener('mousedown', handler), 0)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('mousedown', handler)
    }
  }, [])

  const items = isAuthenticated
    ? (serverCart ?? []).map((i) => ({
        id: String(i.id),
        image: i.variant.product.images[0],
        name: i.variant.product.name,
        size: i.variant.size,
        color: i.variant.color,
        price: i.variant.product.basePrice,
        quantity: i.quantity,
      }))
    : localCart.items.map((i) => ({
        id: String(i.variantId),
        image: i.productImage,
        name: i.productName,
        size: i.size,
        color: i.color,
        price: i.price,
        quantity: i.quantity,
      }))

  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const PREVIEW_MAX = 4

  return (
    <div
      ref={ref}
      className="absolute right-0 top-full mt-2 w-80 bg-white border border-neutral-200 shadow-lg z-50"
    >
      {items.length === 0 ? (
        <div className="p-6 text-center text-sm text-neutral-400">購物車是空的</div>
      ) : (
        <>
          <div className="max-h-64 overflow-y-auto divide-y divide-neutral-100">
            {items.slice(0, PREVIEW_MAX).map((item) => (
              <div key={item.id} className="flex gap-3 p-3">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-14 object-cover bg-neutral-50 flex-shrink-0"
                  onError={(e) => {
                    const img = e.target as HTMLImageElement
                    img.onerror = null
                    img.src = 'https://placehold.co/56x56/f5f5f5/999?text=?'
                  }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.name}</p>
                  <p className="text-xs text-neutral-400">{item.color} / {item.size} × {item.quantity}</p>
                  <p className="text-sm font-semibold mt-0.5">NT$ {(item.price * item.quantity).toLocaleString()}</p>
                </div>
              </div>
            ))}
            {items.length > PREVIEW_MAX && (
              <p className="text-xs text-center text-neutral-400 py-2">
                還有 {items.length - PREVIEW_MAX} 件商品...
              </p>
            )}
          </div>

          <div className="border-t border-neutral-100 p-4">
            <div className="flex justify-between text-sm font-semibold mb-3">
              <span>小計</span>
              <span>NT$ {total.toLocaleString()}</span>
            </div>
            <div className="flex gap-2">
              <Link to="/cart" onClick={onClose} className="flex-1">
                <Button variant="outline" size="sm" className="w-full">查看購物車</Button>
              </Link>
              {isAuthenticated && (
                <Link to="/checkout" onClick={onClose} className="flex-1">
                  <Button size="sm" className="w-full">去結帳</Button>
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
