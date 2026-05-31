import { Router, Response } from 'express'
import { prisma } from '../lib/prisma'
import { authenticate, AuthRequest } from '../middleware/auth'
import { cartItemSchema, syncCartSchema } from '../schemas'

const router = Router()
router.use(authenticate)

const cartInclude = {
  variant: {
    include: {
      product: { select: { id: true, name: true, images: true, basePrice: true } },
    },
  },
}

router.get('/', async (req: AuthRequest, res: Response) => {
  const items = await prisma.cartItem.findMany({
    where: { userId: req.userId },
    include: cartInclude,
  })
  res.json({ success: true, data: items })
})

router.post('/', async (req: AuthRequest, res: Response) => {
  const { variantId, quantity } = cartItemSchema.parse(req.body)

  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } })
  if (!variant) {
    res.status(404).json({ success: false, error: '商品規格不存在' })
    return
  }
  if (variant.stock < quantity) {
    res.status(400).json({ success: false, error: `庫存不足，目前僅剩 ${variant.stock} 件` })
    return
  }

  const item = await prisma.cartItem.upsert({
    where: { userId_variantId: { userId: req.userId!, variantId } },
    create: { userId: req.userId!, variantId, quantity },
    update: { quantity },
    include: cartInclude,
  })

  res.json({ success: true, data: item })
})

router.delete('/:variantId', async (req: AuthRequest, res: Response) => {
  const variantId = parseInt(req.params.variantId as string)
  if (isNaN(variantId)) { res.status(400).json({ success: false, error: '無效的規格 ID' }); return }
  await prisma.cartItem.deleteMany({
    where: { userId: req.userId, variantId },
  })
  res.json({ success: true })
})

router.delete('/', async (req: AuthRequest, res: Response) => {
  await prisma.cartItem.deleteMany({ where: { userId: req.userId } })
  res.json({ success: true })
})

// 登入後同步本地購物車到資料庫
router.post('/sync', async (req: AuthRequest, res: Response) => {
  const { items } = syncCartSchema.parse(req.body)

  for (const item of items) {
    const variant = await prisma.productVariant.findUnique({ where: { id: item.variantId } })
    if (!variant) continue

    await prisma.cartItem.upsert({
      where: { userId_variantId: { userId: req.userId!, variantId: item.variantId } },
      create: { userId: req.userId!, variantId: item.variantId, quantity: item.quantity },
      update: { quantity: item.quantity },
    })
  }

  const synced = await prisma.cartItem.findMany({
    where: { userId: req.userId },
    include: cartInclude,
  })

  res.json({ success: true, data: synced })
})

export default router
