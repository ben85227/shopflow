import { useParams, useSearchParams, Link } from 'react-router-dom'
import { useOrder } from '../hooks/useOrders'
import { OrderStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import type { Order } from '../types'

const STEPS: { status: Order['status']; label: string }[] = [
  { status: 'PENDING',   label: '待處理' },
  { status: 'PAID',      label: '已付款' },
  { status: 'SHIPPED',   label: '已出貨' },
  { status: 'DELIVERED', label: '已送達' },
]

function StatusStepper({ status }: { status: Order['status'] }) {
  if (status === 'CANCELLED') {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-5 py-3 text-sm font-medium mb-8">
        此訂單已取消
      </div>
    )
  }

  const currentIndex = STEPS.findIndex((s) => s.status === status)

  return (
    <div className="mb-8">
      <div className="flex items-center">
        {STEPS.map((step, i) => {
          const done = i <= currentIndex
          const isLast = i === STEPS.length - 1
          return (
            <div key={step.status} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-colors ${
                  done ? 'bg-black border-black text-white' : 'bg-white border-neutral-200 text-neutral-300'
                }`}>
                  {i < currentIndex ? '✓' : i + 1}
                </div>
                <span className={`mt-1.5 text-xs whitespace-nowrap ${done ? 'text-black font-medium' : 'text-neutral-400'}`}>
                  {step.label}
                </span>
              </div>
              {!isLast && (
                <div className={`flex-1 h-0.5 mx-1 mb-4 ${i < currentIndex ? 'bg-black' : 'bg-neutral-200'}`} />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const isSuccess = searchParams.get('success') === '1'
  const { data: order, isLoading } = useOrder(Number(id))

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-10 animate-pulse">
        <div className="h-8 bg-neutral-100 rounded w-1/3 mb-6" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-4 bg-neutral-100 rounded" />)}
        </div>
      </div>
    )
  }

  if (!order) return <div className="text-center py-20">訂單不存在</div>

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      {isSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-5 py-4 mb-8 text-sm">
          <p className="font-semibold">訂單成立成功！</p>
          <p className="mt-0.5">感謝您的購買，我們將盡快為您處理訂單。</p>
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">訂單 #{order.id}</h1>
          <p className="text-sm text-neutral-400 mt-1">
            {new Date(order.createdAt).toLocaleDateString('zh-TW', {
              year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <StatusStepper status={order.status} />

      {/* Items */}
      <div className="border border-neutral-200 mb-6">
        <div className="px-5 py-3 border-b border-neutral-100 bg-neutral-50">
          <p className="text-sm font-semibold">商品明細</p>
        </div>
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between items-center px-5 py-4 border-b border-neutral-100 last:border-0">
            <div>
              <p className="text-sm font-medium">{item.productName}</p>
              <p className="text-xs text-neutral-400 mt-0.5">{item.color} / {item.size} × {item.quantity}</p>
            </div>
            <span className="text-sm font-semibold">NT$ {(item.unitPrice * item.quantity).toLocaleString()}</span>
          </div>
        ))}
        <div className="flex justify-between px-5 py-4 font-semibold">
          <span>總計</span>
          <span>NT$ {order.totalAmount.toLocaleString()}</span>
        </div>
      </div>

      {/* Shipping */}
      <div className="border border-neutral-200">
        <div className="px-5 py-3 border-b border-neutral-100 bg-neutral-50">
          <p className="text-sm font-semibold">收件資訊</p>
        </div>
        <div className="px-5 py-4 text-sm space-y-1">
          <p><span className="text-neutral-400">收件人：</span>{order.recipientName}</p>
          <p><span className="text-neutral-400">地址：</span>{order.address}</p>
          <p><span className="text-neutral-400">電話：</span>{order.phone}</p>
        </div>
      </div>

      <div className="flex gap-3 mt-8">
        <Link to="/orders"><Button variant="outline">返回訂單列表</Button></Link>
        <Link to="/products"><Button>繼續購物</Button></Link>
      </div>
    </div>
  )
}
