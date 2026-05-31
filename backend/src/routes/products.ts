import { Router, Request, Response } from 'express'
import { prisma } from '../lib/prisma'

const router = Router()

router.get('/', async (req: Request, res: Response) => {
  const { category, search, sort = 'createdAt', page = '1', limit = '12', minPrice, maxPrice } = req.query

  const where: Record<string, unknown> = { isActive: true }

  if (category && category !== 'all') {
    where.category = category as string
  }

  if (search) {
    where.name = { contains: search as string, mode: 'insensitive' }
  }

  if (minPrice || maxPrice) {
    const priceFilter: Record<string, number> = {}
    if (minPrice) priceFilter.gte = parseInt(minPrice as string)
    if (maxPrice) priceFilter.lte = parseInt(maxPrice as string)
    where.basePrice = priceFilter
  }

  const orderBy: Record<string, string> =
    sort === 'price_asc' ? { basePrice: 'asc' }
    : sort === 'price_desc' ? { basePrice: 'desc' }
    : { createdAt: 'desc' }

  const pageNum = parseInt(page as string, 10)
  const limitNum = parseInt(limit as string, 10)
  const skip = (pageNum - 1) * limitNum

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limitNum,
      include: {
        variants: { select: { id: true, size: true, color: true, stock: true } },
        reviews: { select: { rating: true } },
      },
    }),
    prisma.product.count({ where }),
  ])

  const productsWithRating = products.map((p) => ({
    ...p,
    avgRating: p.reviews.length
      ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length
      : null,
    reviewCount: p.reviews.length,
    reviews: undefined,
  }))

  res.json({
    success: true,
    data: {
      products: productsWithRating,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    },
  })
})

router.get('/:id', async (req: Request, res: Response) => {
  const id = parseInt(req.params.id as string)
  if (isNaN(id)) {
    res.status(404).json({ success: false, error: '商品不存在' })
    return
  }
  const product = await prisma.product.findUnique({
    where: { id, isActive: true },
    include: {
      variants: true,
      reviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  if (!product) {
    res.status(404).json({ success: false, error: '商品不存在' })
    return
  }

  const avgRating = product.reviews.length
    ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
    : null

  res.json({ success: true, data: { ...product, avgRating } })
})

export default router
