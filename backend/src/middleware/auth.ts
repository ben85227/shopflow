import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma'

export interface AuthRequest extends Request {
  userId?: number
  isAdmin?: boolean
}

export async function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ success: false, error: '未授權，請先登入' })
    return
  }

  const token = authHeader.slice(7)
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { userId: number; isAdmin: boolean }
    const user = await prisma.user.findUnique({ where: { id: payload.userId }, select: { id: true } })
    if (!user) {
      res.status(401).json({ success: false, error: '帳號不存在，請重新登入' })
      return
    }
    req.userId = payload.userId
    req.isAdmin = payload.isAdmin ?? false
    next()
  } catch {
    res.status(401).json({ success: false, error: 'Token 無效或已過期' })
  }
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.isAdmin) {
    res.status(403).json({ success: false, error: '需要管理員權限' })
    return
  }
  next()
}
