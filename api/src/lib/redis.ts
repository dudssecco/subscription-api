import { Redis } from 'ioredis'
import { env } from '../config/index.js'

// Cliente Redis
export const redis = new Redis(env.REDIS_URL)

redis.on('connect', () => {
  console.log('Redis conectado')
})

redis.on('error', (err) => {
  console.error('Erro no Redis:', err)
})
