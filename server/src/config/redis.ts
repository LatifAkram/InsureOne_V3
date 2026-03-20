import Redis from 'ioredis'
import { env } from './env.js'
import { logger } from '../utils/logger.js'

let redisClient: Redis | null = null
let redisConnected = false

try {
  redisClient = new Redis(env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    retryStrategy(times: number) {
      if (times > 2) {
        logger.warn('Redis unavailable — running without Redis (OTP/sessions will use in-memory fallback)')
        return null
      }
      return Math.min(times * 500, 2000)
    },
    lazyConnect: true,
    enableReadyCheck: true,
    connectTimeout: 3000,
  })

  redisClient.on('connect', () => {
    redisConnected = true
    logger.info('Redis connected')
  })

  redisClient.on('error', (err: Error) => {
    redisConnected = false
    logger.warn({ err: err.message }, 'Redis connection error (non-fatal)')
  })

  redisClient.on('ready', () => {
    redisConnected = true
    logger.info('Redis ready for commands')
  })

  redisClient.on('close', () => {
    redisConnected = false
  })

  // Try connecting but don't block startup
  redisClient.connect().catch(() => {
    logger.warn('Redis connection failed — continuing without Redis')
  })
} catch {
  logger.warn('Redis initialization failed — continuing without Redis')
}

export const redis = redisClient

export function isRedisConnected(): boolean {
  return redisConnected && redisClient !== null
}

/* ---------- Session Caching Helpers ---------- */
const memoryStore = new Map<string, { data: string; expires: number }>()

function memGet(key: string): string | null {
  const entry = memoryStore.get(key)
  if (!entry) return null
  if (Date.now() > entry.expires) { memoryStore.delete(key); return null }
  return entry.data
}

function memSet(key: string, value: string, ttlSeconds: number) {
  memoryStore.set(key, { data: value, expires: Date.now() + ttlSeconds * 1000 })
}

function memDel(key: string) {
  memoryStore.delete(key)
}

export async function cacheSession(sessionId: string, data: Record<string, unknown>, ttlSeconds = 3600) {
  if (isRedisConnected() && redis) {
    await redis.setex(`session:${sessionId}`, ttlSeconds, JSON.stringify(data))
  } else {
    memSet(`session:${sessionId}`, JSON.stringify(data), ttlSeconds)
  }
}

export async function getSession(sessionId: string): Promise<Record<string, unknown> | null> {
  if (isRedisConnected() && redis) {
    const raw = await redis.get(`session:${sessionId}`)
    return raw ? JSON.parse(raw) : null
  }
  const raw = memGet(`session:${sessionId}`)
  return raw ? JSON.parse(raw) : null
}

export async function deleteSession(sessionId: string) {
  if (isRedisConnected() && redis) {
    await redis.del(`session:${sessionId}`)
  } else {
    memDel(`session:${sessionId}`)
  }
}

/* ---------- Rate Limiting Helpers ---------- */
export async function checkRateLimit(key: string, limit: number, windowSeconds: number): Promise<{ allowed: boolean; remaining: number }> {
  if (isRedisConnected() && redis) {
    const current = await redis.incr(`rl:${key}`)
    if (current === 1) await redis.expire(`rl:${key}`, windowSeconds)
    return { allowed: current <= limit, remaining: Math.max(0, limit - current) }
  }
  // In-memory fallback
  const fullKey = `rl:${key}`
  const raw = memGet(fullKey)
  const current = raw ? parseInt(raw, 10) + 1 : 1
  memSet(fullKey, String(current), windowSeconds)
  return { allowed: current <= limit, remaining: Math.max(0, limit - current) }
}

/* ---------- Message Queue Helpers ---------- */
export async function enqueueMessage(queue: string, message: Record<string, unknown>) {
  if (isRedisConnected() && redis) {
    await redis.lpush(`mq:${queue}`, JSON.stringify(message))
  }
}

export async function dequeueMessage(queue: string): Promise<Record<string, unknown> | null> {
  if (isRedisConnected() && redis) {
    const raw = await redis.rpop(`mq:${queue}`)
    return raw ? JSON.parse(raw) : null
  }
  return null
}

/* ---------- Vector Search Placeholder ---------- */
export async function storeVector(key: string, vector: number[], metadata?: Record<string, unknown>) {
  if (isRedisConnected() && redis) {
    await redis.hset(`vec:${key}`, 'vector', JSON.stringify(vector), 'metadata', JSON.stringify(metadata || {}))
  }
}

export async function getVector(key: string) {
  if (isRedisConnected() && redis) {
    const data = await redis.hgetall(`vec:${key}`)
    if (!data.vector) return null
    return { vector: JSON.parse(data.vector), metadata: JSON.parse(data.metadata || '{}') }
  }
  return null
}
