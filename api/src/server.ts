import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { env } from './config/index.js'
import { subscriptionRoutes } from './modules/subscription/index.js'
import { AppError } from './shared/index.js'
import type { ApiErrorResponse } from './shared/index.js'

const fastify = Fastify({
  logger: {
    level: env.NODE_ENV === 'development' ? 'info' : 'warn',
  },
})

async function bootstrap() {
  // CORS
  await fastify.register(cors, {
    origin: true,
  })

  // Swagger (documentação)
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'Subscription API',
        description: 'API de pagamento de assinaturas',
        version: '2.0.0',
      },
      tags: [
        { name: 'Subscription', description: 'Endpoints de assinatura' },
      ],
    },
  })

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
  })

  // Error handler global
  fastify.setErrorHandler((error: Error & { validation?: unknown }, request, reply) => {
    request.log.error(error)

    // Erros da aplicação (AppError)
    if (error instanceof AppError) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      }
      return reply.status(error.statusCode).send(response)
    }

    // Erros de validação do Fastify
    if (error.validation) {
      const response: ApiErrorResponse = {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Erro de validação',
          details: { errors: error.validation },
        },
      }
      return reply.status(400).send(response)
    }

    // Erro genérico
    const response: ApiErrorResponse = {
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Erro interno do servidor',
      },
    }
    return reply.status(500).send(response)
  })

  // Rotas
  await fastify.register(subscriptionRoutes, { prefix: '/api/v2/subscription' })

  // Health check
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() }
  })

  // Inicia servidor
  try {
    await fastify.listen({ port: env.PORT, host: '0.0.0.0' })
    console.log(`Servidor rodando em http://localhost:${env.PORT}`)
    console.log(`Documentação em http://localhost:${env.PORT}/docs`)
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

bootstrap()
