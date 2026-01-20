import { prisma, processPayment } from '../../lib/index.js'
import { SUBSCRIPTION_LIMITS } from '../../config/index.js'
import {
  ConflictError,
  LimitExceededError,
  NotFoundError,
  ErrorCodes,
} from '../../shared/index.js'
import {
  sendCrmSubscriptionCreated,
  sendEmailSubscriptionConfirmation,
} from '../../queues/index.js'
import { planRepository, userPlanRepository } from './repositories/index.js'
import { subscriptionCacheService } from './cache/index.js'
import type { CardPayRequest, CardPayResponseData } from './dtos/index.js'

// ========== FUNÇÕES AUXILIARES ==========

// Verifica se usuário já tem plano ativo
async function checkUserHasActivePlan(userId: string): Promise<void> {
  // 1. Tenta buscar no cache primeiro (rápido)
  const cachedPlanId = await subscriptionCacheService.getUserActivePlan(userId)
  if (cachedPlanId) {
    throw new ConflictError(ErrorCodes.USER_HAS_ACTIVE_PLAN)
  }

  // 2. Se não está no cache, busca no banco
  const activePlan = await userPlanRepository.findActiveByUserId(userId)
  if (activePlan) {
    // Encontrou no banco, salva no cache para próxima vez
    await subscriptionCacheService.setUserActivePlan(userId, activePlan.planId)
    throw new ConflictError(ErrorCodes.USER_HAS_ACTIVE_PLAN)
  }
}

// Verifica se usuário tem pagamento pendente
async function checkUserHasPendingPayment(userId: string): Promise<void> {
  const cachedPendingId = await subscriptionCacheService.getUserPendingPayment(userId)
  if (cachedPendingId) {
    throw new ConflictError(ErrorCodes.USER_HAS_PENDING_PAYMENT)
  }

  const pendingPayment = await userPlanRepository.findPendingByUserId(userId)
  if (pendingPayment) {
    await subscriptionCacheService.setUserPendingPayment(userId, pendingPayment.id)
    throw new ConflictError(ErrorCodes.USER_HAS_PENDING_PAYMENT)
  }
}

// Verifica se limite de tickets foi atingido
async function checkTicketLimit(): Promise<void> {
  const currentCount = await subscriptionCacheService.incrementTicketCounter()

  if (currentCount > SUBSCRIPTION_LIMITS.MAX_TICKETS_PER_WINDOW) {
    throw new LimitExceededError(ErrorCodes.SUBSCRIPTION_LIMIT_REACHED, {
      limit: SUBSCRIPTION_LIMITS.MAX_TICKETS_PER_WINDOW,
      windowSeconds: SUBSCRIPTION_LIMITS.WINDOW_DURATION_SECONDS,
    })
  }
}

// Valida se plano existe e está ativo
async function validatePlanExists(planId: string): Promise<{ id: string; name: string }> {
  const plan = await planRepository.findActiveById(planId)

  if (!plan) {
    throw new NotFoundError(ErrorCodes.PLAN_NOT_FOUND)
  }

  return { id: plan.id, name: plan.name }
}

// Busca dados do usuário
async function getUserInfo(userId: string): Promise<{ id: string; email: string }> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true },
  })

  if (!user) {
    throw new NotFoundError(ErrorCodes.USER_NOT_FOUND)
  }

  return user
}

// Envia mensagens para filas (não bloqueia se falhar)
async function sendQueueMessages(
  userId: string,
  userEmail: string,
  planId: string,
  planName: string,
  subscriptionId: string,
  transactionId: string
): Promise<void> {
  // Promise.allSettled não lança erro se uma falhar
  const results = await Promise.allSettled([
    sendCrmSubscriptionCreated({
      userId,
      planId,
      subscriptionId,
      transactionId,
      planName,
    }),
    sendEmailSubscriptionConfirmation({
      userId,
      userEmail,
      planName,
      subscriptionId,
    }),
  ])

  // Loga erros mas não bloqueia
  results.forEach((result, index) => {
    const queueName = index === 0 ? 'CRM' : 'Email'
    if (result.status === 'rejected') {
      console.error(`Falha ao enviar para fila ${queueName}:`, result.reason)
    }
  })
}

// ========== SERVICE PRINCIPAL ==========

export const subscriptionService = {
  async processCardPayment(userId: string, request: CardPayRequest): Promise<CardPayResponseData> {
    // 1. Busca dados do usuário
    const userInfo = await getUserInfo(userId)

    // 2. Verifica se já tem plano ativo
    await checkUserHasActivePlan(userId)

    // 3. Verifica se tem pagamento pendente
    await checkUserHasPendingPayment(userId)

    // 4. Verifica limite de tickets
    await checkTicketLimit()

    // 5. Valida se plano existe
    const plan = await validatePlanExists(request.planId)

    // 6. Cria assinatura como PENDING
    const userPlan = await userPlanRepository.create({
      userId,
      planId: request.planId,
      status: 'PENDING',
    })

    // Marca pagamento como pendente no cache
    await subscriptionCacheService.setUserPendingPayment(userId, userPlan.id)

    // 7. Processa pagamento
    const paymentResult = await processPayment({
      userId,
      planId: request.planId,
      amount: 0, // Mock não usa amount
    })

    // 8. Atualiza assinatura para ACTIVE
    const updatedUserPlan = await userPlanRepository.update(userPlan.id, {
      status: 'ACTIVE',
      externalPaymentId: paymentResult.transactionId,
    })

    // 9. Atualiza cache
    await subscriptionCacheService.setUserActivePlan(userId, request.planId)
    await subscriptionCacheService.clearUserPendingPayment(userId)

    // 10. Envia para filas 
    sendQueueMessages(
      userId,
      userInfo.email,
      plan.id,
      plan.name,
      updatedUserPlan.id,
      paymentResult.transactionId
    )

    // 11. Retorna resposta
    return {
      subscriptionId: updatedUserPlan.id,
      planId: updatedUserPlan.plan.id,
      planName: updatedUserPlan.plan.name,
      status: 'ACTIVE',
      transactionId: paymentResult.transactionId,
      createdAt: updatedUserPlan.createdAt.toISOString(),
    }
  },
}
