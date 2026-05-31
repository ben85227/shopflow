import { Link, useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema, type LoginInput } from '../schemas'
import { useAuthStore } from '../stores/authStore'
import { useLocalCartStore } from '../stores/cartStore'
import { useSyncCart } from '../hooks/useCart'
import { Button } from '../components/ui/Button'
import api from '../lib/axios'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, isAuthenticated } = useAuthStore()
  const localCart = useLocalCartStore()
  const syncCart = useSyncCart()

  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })

  if (isAuthenticated) return <Navigate to="/" replace />

  const onSubmit = async (data: LoginInput) => {
    try {
      const res = await api.post('/auth/login', data)
      const { token, user } = res.data.data
      login(token, user)

      // 登入後同步本地購物車（失敗不影響登入流程）
      if (localCart.items.length > 0) {
        try {
          await syncCart.mutateAsync(
            localCart.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }))
          )
        } catch {}
      }

      const from = (location.state as { from?: string })?.from || '/'
      navigate(from)
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error
      setError('root', { message: msg || '登入失敗' })
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold">登入</h1>
          <p className="text-sm text-neutral-400 mt-1">歡迎回來</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
              placeholder="••••••••"
            />
            {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password.message}</p>}
          </div>

          {errors.root && (
            <p className="text-sm text-red-500 bg-red-50 px-4 py-3">{errors.root.message}</p>
          )}

          <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
            登入
          </Button>
        </form>

        <div className="mt-4 p-4 bg-neutral-50 text-xs text-neutral-500">
          <p className="font-medium mb-1">Demo 帳號</p>
          <p>Email：demo@shopflow.com</p>
          <p>密碼：demo123456</p>
        </div>

        <p className="text-center text-sm text-neutral-500 mt-6">
          還沒有帳號？{' '}
          <Link to="/register" className="underline hover:text-black">立即註冊</Link>
        </p>
      </div>
    </div>
  )
}
