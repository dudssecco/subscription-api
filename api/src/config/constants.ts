// Prefixos das chaves no Redis (evita colisão de nomes)
export const CACHE_PREFIX = {
  USER_ACTIVE_PLAN: 'user:active_plan',
  USER_PENDING_PAYMENT: 'user:pending_payment',
  SUBSCRIPTION_TICKET_COUNTER: 'subscription:ticket_counter',
} as const

// Tempo de vida do cache em segundos
export const CACHE_TTL = {
  USER_ACTIVE_PLAN: 300,        // 5 minutos
  USER_PENDING_PAYMENT: 600,    // 10 minutos
  TICKET_COUNTER_WINDOW: 300,   // 5 minutos
} as const

// Limites de negócio
export const SUBSCRIPTION_LIMITS = {
  MAX_TICKETS_PER_WINDOW: 25000,      // máximo de assinaturas por janela
  WINDOW_DURATION_SECONDS: 300,        // 5 minutos
} as const

// Função helper para gerar a chave do contador de tickets
// Cada janela de 5 min tem uma chave diferente
export function getTicketCounterKey(): string {
  const windowId = Math.floor(Date.now() / (SUBSCRIPTION_LIMITS.WINDOW_DURATION_SECONDS * 1000))
  return `${CACHE_PREFIX.SUBSCRIPTION_TICKET_COUNTER}:${windowId}`
}
