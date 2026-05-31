import { z } from 'zod'

export const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(6, '密碼至少 6 個字元'),
  name: z.string().min(1, '請輸入姓名'),
})

export const loginSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
})

export const cartItemSchema = z.object({
  variantId: z.number().int().positive(),
  quantity: z.number().int().min(1).max(10),
})

export const syncCartSchema = z.object({
  items: z.array(cartItemSchema),
})

export const checkoutSchema = z.object({
  recipientName: z.string().min(1, '請輸入收件人姓名'),
  address: z.string().min(5, '請輸入完整地址'),
  phone: z.string().regex(/^09\d{8}$/, '請輸入有效的手機號碼'),
})

export const reviewSchema = z.object({
  productId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  content: z.string().min(5, '評論至少 5 個字').max(500),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type CartItemInput = z.infer<typeof cartItemSchema>
export type CheckoutInput = z.infer<typeof checkoutSchema>
export type ReviewInput = z.infer<typeof reviewSchema>
