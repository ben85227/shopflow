import { Router, Response } from 'express'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { authenticate, requireAdmin, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticate, requireAdmin)

// Stats
router.get('/stats', async (_req: AuthRequest, res: Response) => {
  const [orderCount, productCount, revenue, userCount] = await Promise.all([
    prisma.order.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.order.aggregate({
      _sum: { totalAmount: true },
      where: { status: { not: 'CANCELLED' } },
    }),
    prisma.user.count({ where: { isAdmin: false } }),
  ])
  res.json({
    success: true,
    data: {
      orderCount,
      productCount,
      totalRevenue: revenue._sum.totalAmount ?? 0,
      userCount,
    },
  })
})

// Orders
router.get('/orders', async (_req: AuthRequest, res: Response) => {
  const orders = await prisma.order.findMany({
    include: {
      user: { select: { name: true, email: true } },
      items: true,
    },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: orders })
})

const updateStatusSchema = z.object({
  status: z.enum(['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
})

router.patch('/orders/:id/status', async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id as string)
  if (isNaN(id)) { res.status(400).json({ success: false, error: '無效的訂單 ID' }); return }
  const { status } = updateStatusSchema.parse(req.body)
  const order = await prisma.order.update({
    where: { id },
    data: { status },
  })
  res.json({ success: true, data: order })
})

// Products
router.get('/products', async (_req: AuthRequest, res: Response) => {
  const products = await prisma.product.findMany({
    include: { variants: true },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: products })
})

const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  basePrice: z.number().int().positive().optional(),
  isActive: z.boolean().optional(),
  images: z.array(z.string()).optional(),
})

router.patch('/products/:id', async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id as string)
  if (isNaN(id)) { res.status(400).json({ success: false, error: '無效的商品 ID' }); return }
  const data = updateProductSchema.parse(req.body)
  const product = await prisma.product.update({
    where: { id },
    data,
    include: { variants: true },
  })
  res.json({ success: true, data: product })
})

const createProductSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  basePrice: z.number().int().positive(),
  category: z.string().min(1),
  images: z.array(z.string()).min(1),
  variants: z.array(z.object({
    size: z.string().min(1),
    color: z.string().min(1),
    stock: z.number().int().min(0),
  })).min(1),
})

router.post('/products', async (req: AuthRequest, res: Response) => {
  const { variants, ...productData } = createProductSchema.parse(req.body)
  const product = await prisma.product.create({
    data: { ...productData, variants: { create: variants } },
    include: { variants: true },
  })
  res.status(201).json({ success: true, data: product })
})

export default router
