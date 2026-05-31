import { Link, useNavigate, Navigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { registerSchema, type RegisterInput } from '../schemas'
import { useAuthStore } from '../stores/authStore'
import { useLocalCartStore } from '../stores/cartStore'
import { useSyncCart } from '../hooks/useCart'
import { Button } from '../components/ui/Button'
import api from '../lib/axios'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login, isAuthenticated } = useAuthStore()
  const localCart = useLocalCartStore()
  const syncCart = useSyncCart()

  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  })

  if (isAuthenticated) return <Navigate to="/" replace />

  const onSubmit = async (data: RegisterInput) => {
    try {
      const res = await api.post('/auth/register', data)
      const { token, user } = res.data.data
      login(token, user)

      if (localCart.items.length > 0) {
        try {
          await syncCart.mutateAsync(
            localCart.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }))
          )
        } catch {}
      }

      navigate('/')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      setError('root', { message: msg || '註冊失敗' })
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">建立帳號</h1>
          <p className="text-sm text-neutral-400 mt-1">開始你的購物旅程</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">姓名</label>
            <input
              {...register('name')}
              className="w-full border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
              placeholder="王小明"
            />
            {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">Email</label>
            <input
              {...register('email')}
              type="email"
              className="w-full border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
              placeholder="your@email.com"
            />
            {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1.5">密碼</label>
            <input
              {...register('password')}
              type="password"
              className="w-full border border-neutral-200 px-4 py-3 text-sm focus:outline-none focus:border-black"
              placeholder="至少 6 個字元"
            />
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
          </div>

          {errors.root && (
            <p className="text-sm text-red-500 bg-red-50 px-4 py-3">{errors.root.message}</p>
          )}

          <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
            建立帳號
          </Button>
        </form>

        <p className="text-center text-sm text-neutral-500 mt-6">
          已有帳號？{' '}
          <Link to="/login" className="underline hover:text-black">立即登入</Link>
        </p>
      </div>
    </div>
  )
}
