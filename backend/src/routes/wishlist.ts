import { Router, Response } from 'express'
import { prisma } from '../lib/prisma'
import { authenticate, AuthRequest } from '../middleware/auth'

const router = Router()
router.use(authenticate)

router.get('/', async (req: AuthRequest, res: Response) => {
  const wishlist = await prisma.wishlist.findMany({
    where: { userId: req.userId },
    include: {
      product: { include: { variants: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: wishlist })
})

router.post('/:productId', async (req: AuthRequest, res: Response) => {
  const productId = parseInt(req.params.productId as string)
  if (isNaN(productId)) { res.status(400).json({ success: false, error: '無效的商品 ID' }); return }

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } })
  if (!product) { res.status(404).json({ success: false, error: '商品不存在' }); return }

  const item = await prisma.wishlist.upsert({
    where: { userId_productId: { userId: req.userId!, productId } },
    create: { userId: req.userId!, productId },
    update: {},
  })
  res.status(201).json({ success: true, data: item })
})

router.delete('/:productId', async (req: AuthRequest, res: Response) => {
  const productId = parseInt(req.params.productId as string)
  if (isNaN(productId)) { res.status(400).json({ success: false, error: '無效的商品 ID' }); return }
  await prisma.wishlist.deleteMany({ where: { userId: req.userId, productId } })
  res.json({ success: true })
})

export default router
