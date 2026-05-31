import { z } from 'zod'

export const registerSchema = z.object({
  email: z.email('請輸入有效的 Email'),
  password: z.string().min(6, '密碼至少 6 個字元'),
  name: z.string().min(1, '請輸入姓名'),
})

export const loginSchema = z.object({
  email: z.email('請輸入有效的 Email'),
  password: z.string().min(1, '請輸入密碼'),
})

export const checkoutSchema = z.object({
  recipientName: z.string().min(1, '請輸入收件人姓名'),
  address: z.string().min(5, '請輸入完整地址'),
  phone: z.string().regex(/^09\d{8}$/, '請輸入有效的手機號碼（格式：09XXXXXXXX）'),
})

export const reviewSchema = z.object({
  productId: z.number(),
  rating: z.number().min(1, '請選擇星等').max(5),
  content: z.string().min(5, '評論至少 5 個字').max(500, '評論最多 500 個字'),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type CheckoutInput = z.infer<typeof checkoutSchema>
export type ReviewInput = z.infer<typeof reviewSchema>
