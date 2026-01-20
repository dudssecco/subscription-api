import { redis } from '../../../lib/index.js'
import {
  CACHE_PREFIX,
  CACHE_TTL,
  SUBSCRIPTION_LIMITS,
  getTicketCounterKey,
} from '../../../config/index.js'

export const subscriptionCacheService = {
  // ========== PLANO ATIVO ==========

  // Busca planId do plano ativo do usuário
  async getUserActivePlan(userId: string): Promise<string | null> {
    const key = `${CACHE_PREFIX.USER_ACTIVE_PLAN}:${userId}`
    return redis.get(key)
  },

  // Salva planId do plano ativo (TTL 5 min)
  async setUserActivePlan(userId: string, planId: string): Promise<void> {
    const key = `${CACHE_PREFIX.USER_ACTIVE_PLAN}:${userId}`
    await redis.setex(key, CACHE_TTL.USER_ACTIVE_PLAN, planId)
  },

  // Remove cache do plano ativo
  async clearUserActivePlan(userId: string): Promise<void> {
    const key = `${CACHE_PREFIX.USER_ACTIVE_PLAN}:${userId}`
    await redis.del(key)
  },

  // ========== PAGAMENTO PENDENTE ==========

  // Busca userPlanId do pagamento pendente
  async getUserPendingPayment(userId: string): Promise<string | null> {
    const key = `${CACHE_PREFIX.USER_PENDING_PAYMENT}:${userId}`
    return redis.get(key)
  },

  // Salva userPlanId do pagamento pendente (TTL 10 min)
  async setUserPendingPayment(userId: string, userPlanId: string): Promise<void> {
    const key = `${CACHE_PREFIX.USER_PENDING_PAYMENT}:${userId}`
    await redis.setex(key, CACHE_TTL.USER_PENDING_PAYMENT, userPlanId)
  },

  // Remove cache do pagamento pendente
  async clearUserPendingPayment(userId: string): Promise<void> {
    const key = `${CACHE_PREFIX.USER_PENDING_PAYMENT}:${userId}`
    await redis.del(key)
  },

  // ========== CONTADOR DE TICKETS ==========

  // Incrementa contador e retorna valor atual
  async incrementTicketCounter(): Promise<number> {
    const key = getTicketCounterKey()
    const count = await redis.incr(key)

    // Se for o primeiro da janela, define TTL
    if (count === 1) {
      await redis.expire(key, SUBSCRIPTION_LIMITS.WINDOW_DURATION_SECONDS)
    }

    return count
  },

  // Busca contagem atual (para debug/monitoramento)
  async getTicketCount(): Promise<number> {
    const key = getTicketCounterKey()
    const count = await redis.get(key)
    return count ? parseInt(count, 10) : 0
  },
}
