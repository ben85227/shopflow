import { Router, Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma'
import { registerSchema, loginSchema } from '../schemas'
import { authenticate, AuthRequest } from '../middleware/auth'

const router = Router()

const USER_SELECT = { id: true, email: true, name: true, isAdmin: true, createdAt: true }

function signToken(userId: number, isAdmin: boolean) {
  return jwt.sign({ userId, isAdmin }, process.env.JWT_SECRET!, { expiresIn: '7d' })
}

router.post('/register', async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body)

  const exists = await prisma.user.findUnique({ where: { email: data.email } })
  if (exists) {
    res.status(409).json({ success: false, error: '此 Email 已被註冊' })
    return
  }

  const hashed = await bcrypt.hash(data.password, 10)
  const user = await prisma.user.create({
    data: { email: data.email, password: hashed, name: data.name },
    select: USER_SELECT,
  })

  const token = signToken(user.id, user.isAdmin)
  res.status(201).json({ success: true, data: { token, user } })
})

router.post('/login', async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body)

  const user = await prisma.user.findUnique({ where: { email: data.email } })
  if (!user) {
    res.status(401).json({ success: false, error: 'Email 或密碼錯誤' })
    return
  }

  const valid = await bcrypt.compare(data.password, user.password)
  if (!valid) {
    res.status(401).json({ success: false, error: 'Email 或密碼錯誤' })
    return
  }

  const token = signToken(user.id, user.isAdmin)
  const { password: _, ...safeUser } = user
  res.json({ success: true, data: { token, user: safeUser } })
})

router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: USER_SELECT,
  })
  res.json({ success: true, data: user })
})

export default router
