import type { FastifyRequest, FastifyReply } from 'fastify'
import { cardPayRequestSchema, type CardPayResponse } from './dtos/index.js'
import { subscriptionService } from './subscription.service.js'
import { ValidationError } from '../../shared/index.js'

export async function cardPayHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<CardPayResponse> {
  // Pega userId do header
  const userId = (request.headers as Record<string, string>)['x-user-id']

  // Usado para validar se o usuário está autenticado, poderia ser um bearer token também.
  if (!userId) {
    throw new ValidationError({ message: 'Header X-User-Id é obrigatório' })
  }

  // Valida body com Zod
  const parseResult = cardPayRequestSchema.safeParse(request.body)

  if (!parseResult.success) {
    throw new ValidationError({
      errors: parseResult.error.issues,
    })
  }

  // Chama o service
  const result = await subscriptionService.processCardPayment(userId, parseResult.data)

  // Retorna resposta padronizada
  return reply.status(201).send({
    success: true,
    data: result,
  })
}
