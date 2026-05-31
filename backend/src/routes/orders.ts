import { Router, Response } from 'express'
import { prisma } from '../lib/prisma'
import { authenticate, AuthRequest } from '../middleware/auth'
import { checkoutSchema } from '../schemas'

const router = Router()
router.use(authenticate)

router.get('/', async (req: AuthRequest, res: Response) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.userId },
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: orders })
})

router.get('/:id', async (req: AuthRequest, res: Response) => {
  const id = parseInt(req.params.id as string)
  if (isNaN(id)) {
    res.status(400).json({ success: false, error: '無效的訂單 ID' })
    return
  }
  const order = await prisma.order.findFirst({
    where: { id, userId: req.userId },
    include: { items: true },
  })

  if (!order) {
    res.status(404).json({ success: false, error: '訂單不存在' })
    return
  }

  res.json({ success: true, data: order })
})

router.post('/', async (req: AuthRequest, res: Response) => {
  const shippingData = checkoutSchema.parse(req.body)

  const cartItems = await prisma.cartItem.findMany({
    where: { userId: req.userId },
    include: {
      variant: { include: { product: true } },
    },
  })

  if (cartItems.length === 0) {
    res.status(400).json({ success: false, error: '購物車是空的' })
    return
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      // 盲扣庫存，防止超賣
      for (const item of cartItems) {
        const updated = await tx.productVariant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        })

        if (updated.count === 0) {
          throw new Error(`商品「${item.variant.product.name} ${item.variant.size}」庫存不足`)
        }
      }

      const totalAmount = cartItems.reduce(
        (sum, item) => sum + item.variant.product.basePrice * item.quantity,
        0
      )

      const newOrder = await tx.order.create({
        data: {
          userId: req.userId!,
          totalAmount,
          ...shippingData,
          items: {
            create: cartItems.map((item) => ({
              variantId: item.variantId,
              quantity: item.quantity,
              unitPrice: item.variant.product.basePrice,
              productName: item.variant.product.name,
              size: item.variant.size,
              color: item.variant.color,
            })),
          },
        },
        include: { items: true },
      })

      await tx.cartItem.deleteMany({ where: { userId: req.userId } })

      return newOrder
    })

    res.status(201).json({ success: true, data: order })
  } catch (err) {
    if (err instanceof Error) {
      res.status(400).json({ success: false, error: err.message })
      return
    }
    throw err
  }
})

export default router
