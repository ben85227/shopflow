import { Link } from 'react-router-dom'
import { useOrders } from '../hooks/useOrders'
import { OrderStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'

export default function OrdersPage() {
  const { data: orders, isLoading } = useOrders()

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="border border-neutral-200 p-6 space-y-3">
              <div className="h-4 bg-neutral-100 rounded w-1/3" />
              <div className="h-4 bg-neutral-100 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-8">我的訂單</h1>

      {!orders || orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-neutral-400 mb-6">還沒有任何訂單</p>
          <Link to="/products"><Button variant="outline">開始購物</Button></Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="block border border-neutral-200 p-6 hover:border-black transition-colors"
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold">訂單 #{order.id}</p>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    {new Date(order.createdAt).toLocaleDateString('zh-TW', {
                      year: 'numeric', month: 'long', day: 'numeric'
                    })}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>
              <div className="text-sm text-neutral-600">
                {order.items.map((item) => (
                  <span key={item.id} className="mr-2">
                    {item.productName} ({item.size}) × {item.quantity}
                  </span>
                ))}
              </div>
              <p className="text-sm font-semibold mt-3">
                NT$ {order.totalAmount.toLocaleString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
