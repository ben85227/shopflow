import { useState, useMemo } from 'react'
import { useNavigate, Navigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useServerCart } from '../hooks/useCart'
import { useCreateOrder } from '../hooks/useOrders'
import { checkoutSchema, type CheckoutInput } from '../schemas'
import { Button } from '../components/ui/Button'

export default function CheckoutPage() {
  const navigate = useNavigate()
  const { data: cart, isLoading: cartLoading } = useServerCart()
  const createOrder = useCreateOrder()
  const [submitError, setSubmitError] = useState('')

  const { register, handleSubmit, formState: { errors } } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
  })

  const total = useMemo(
    () => cart?.reduce((sum, i) => sum + i.variant.product.basePrice * i.quantity, 0) ?? 0,
    [cart]
  )

  const onSubmit = async (data: CheckoutInput) => {
    try {
      const res = await createOrder.mutateAsync(data)
      navigate(`/orders/${res.data.data.id}?success=1`)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      setSubmitError(msg || '結帳失敗，請稍後再試')
    }
  }

  if (cartLoading) return <div className="max-w-4xl mx-auto px-4 py-10 animate-pulse"><div className="h-96 bg-neutral-100 rounded" /></div>
  if (!cart || cart.length === 0) return <Navigate to="/cart" replace />

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold mb-8">結帳</h1>

      <div className="grid md:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit(onSubmit)} className="md:col-span-2 space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1.5">收件人姓名</label>
            <input
              {...register('recipientName')}
              className="w-full border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
              placeholder="王小明"
            />
            {errors.recipientName && (
              <p className="text-xs text-red-500 mt-1">{errors.recipientName.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">收件地址</label>
            <input
              {...register('address')}
              className="w-full border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
              placeholder="台北市信義區信義路五段7號"
            />
            {errors.address && (
              <p className="text-xs text-red-500 mt-1">{errors.address.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">聯絡電話</label>
            <input
              {...register('phone')}
              className="w-full border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
              placeholder="0912345678"
            />
            {errors.phone && (
              <p className="text-xs text-red-500 mt-1">{errors.phone.message}</p>
            )}
          </div>

          <div className="bg-neutral-50 p-4 text-sm">
            <p className="font-medium mb-1">付款方式</p>
            <p className="text-neutral-500">模擬付款（示範用途，不會實際扣款）</p>
          </div>

          {submitError && (
            <p className="text-sm text-red-500">{submitError}</p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={createOrder.isPending}
          >
            確認下單
          </Button>
        </form>

        <div className="bg-neutral-50 p-6 h-fit">
          <h2 className="font-semibold mb-4">訂單商品</h2>
          <div className="space-y-3 mb-4">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <div>
                  <p className="font-medium">{item.variant.product.name}</p>
                  <p className="text-neutral-400 text-xs">{item.variant.color} / {item.variant.size} × {item.quantity}</p>
                </div>
                <span>NT$ {(item.variant.product.basePrice * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-neutral-200 pt-4 flex justify-between font-semibold">
            <span>總計</span>
            <span>NT$ {total.toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
