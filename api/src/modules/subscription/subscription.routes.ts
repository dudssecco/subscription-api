import type { FastifyInstance } from 'fastify'
import { cardPayHandler } from './subscription.controller.js'

export async function subscriptionRoutes(fastify: FastifyInstance): Promise<void> {
  fastify.post('/card-pay', cardPayHandler)
}
