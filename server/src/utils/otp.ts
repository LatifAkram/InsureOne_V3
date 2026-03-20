import { redis, isRedisConnected } from '../config/redis.js'
import { env } from '../config/env.js'
import { logger } from './logger.js'

// In-memory OTP store fallback
const memOtpStore = new Map<string, { code: string; expires: number }>()

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function sendOTP(phone: string): Promise<void> {
  const code = generateOTP()
  const key = `otp:${phone}`

  if (isRedisConnected() && redis) {
    await redis.setex(key, env.OTP_TTL, code)
  } else {
    memOtpStore.set(key, { code, expires: Date.now() + env.OTP_TTL * 1000 })
  }

  // Simulated — log to console
  logger.info(`OTP for ${phone}: ${code}`)
  console.log(`\n============================`)
  console.log(`   OTP for ${phone}: ${code}`)
  console.log(`   Expires in ${env.OTP_TTL}s`)
  console.log(`============================\n`)
}

export async function verifyOTP(phone: string, code: string): Promise<boolean> {
  const key = `otp:${phone}`

  if (isRedisConnected() && redis) {
    const stored = await redis.get(key)
    if (!stored || stored !== code) return false
    await redis.del(key)
    return true
  }

  // In-memory fallback
  const entry = memOtpStore.get(key)
  if (!entry || entry.code !== code || Date.now() > entry.expires) return false
  memOtpStore.delete(key)
  return true
}
