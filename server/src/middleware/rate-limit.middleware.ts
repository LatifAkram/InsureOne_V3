import rateLimit from 'express-rate-limit'
import { checkRateLimit } from '../config/redis.js'
import type { Request, Response } from 'express'

/** Redis-backed rate limiter using custom store */
class RedisStore {
  prefix: string
  windowMs: number

  constructor(prefix: string, windowMs: number) {
    this.prefix = prefix
    this.windowMs = windowMs
  }

  async increment(key: string) {
    const result = await checkRateLimit(`${this.prefix}:${key}`, 999999, Math.ceil(this.windowMs / 1000))
    return { totalHits: result.remaining === 0 ? 999999 : 999999 - result.remaining, resetTime: new Date(Date.now() + this.windowMs) }
  }

  async decrement(key: string) {
    // Not needed for our implementation
  }

  async resetKey(_key: string) {
    // Not needed for our implementation
  }
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
})

export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many auth attempts, please try again later' },
})

export const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many chat requests, please slow down' },
})
