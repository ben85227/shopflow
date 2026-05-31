import { Router, Request, Response } from 'express'
import { prisma } from '../lib/prisma'
import { authenticate, AuthRequest } from '../middleware/auth'
import { reviewSchema } from '../schemas'

const router = Router()

router.get('/:productId', async (req: Request, res: Response) => {
  const productId = parseInt(req.params.productId as string)
  if (isNaN(productId)) {
    res.status(400).json({ success: false, error: '無效的商品 ID' })
    return
  }
  const reviews = await prisma.review.findMany({
    where: { productId },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  })
  res.json({ success: true, data: reviews })
})

router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  const data = reviewSchema.parse(req.body)

  const existing = await prisma.review.findFirst({
    where: { userId: req.userId, productId: data.productId },
  })

  if (existing) {
    res.status(409).json({ success: false, error: '您已評論過此商品' })
    return
  }

  const review = await prisma.review.create({
    data: { ...data, userId: req.userId! },
    include: { user: { select: { name: true } } },
  })

  res.status(201).json({ success: true, data: review })
})

export default router
