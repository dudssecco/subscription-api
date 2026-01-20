import { z } from 'zod'

// Schema que define todas as env vars obrigatórias e seus tipos
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']),
  PORT: z.coerce.number(),

  // Banco de dados
  DATABASE_URL: z.url(),

  // Redis
  REDIS_URL: z.url(),

  // AWS SQS
  AWS_REGION: z.string(),
  SQS_CRM_QUEUE_URL: z.url(),
  SQS_EMAIL_QUEUE_URL: z.url(),
})

// Tipo gerado automaticamente do schema
export type Environment = z.infer<typeof envSchema>

function loadEnv(): Environment {
  const parsed = envSchema.safeParse(process.env)

  if (!parsed.success) {
    console.error('Variáveis de ambiente inválidas:')
    console.error(parsed.error.issues)
    process.exit(1) // Mata a aplicação se faltar algo
  }

  return parsed.data
}

// Exporta as env vars já validadas e tipadas
export const env = loadEnv()
