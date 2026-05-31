import { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: err.issues[0]?.message || '資料格式錯誤',
    })
    return
  }

  console.error(err)
  res.status(500).json({ success: false, error: '伺服器錯誤' })
}
