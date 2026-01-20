// Todos os códigos de erro da aplicação
export const ErrorCodes = {
  // Subscription
  USER_HAS_ACTIVE_PLAN: 'USER_HAS_ACTIVE_PLAN',
  USER_HAS_PENDING_PAYMENT: 'USER_HAS_PENDING_PAYMENT',
  SUBSCRIPTION_LIMIT_REACHED: 'SUBSCRIPTION_LIMIT_REACHED',
  PLAN_NOT_FOUND: 'PLAN_NOT_FOUND',

  // User
  USER_NOT_FOUND: 'USER_NOT_FOUND',

  // Payment
  PAYMENT_FAILED: 'PAYMENT_FAILED',

  // Generic
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const

// Tipo que aceita apenas os códigos definidos acima
export type ErrorCode = (typeof ErrorCodes)[keyof typeof ErrorCodes]

// Mensagens padrão para cada código
export const ErrorMessages: Record<ErrorCode, string> = {
  [ErrorCodes.USER_HAS_ACTIVE_PLAN]: 'Usuário já possui um plano ativo',
  [ErrorCodes.USER_HAS_PENDING_PAYMENT]: 'Usuário possui um pagamento pendente',
  [ErrorCodes.SUBSCRIPTION_LIMIT_REACHED]: 'Limite de assinaturas atingido para esta janela',
  [ErrorCodes.PLAN_NOT_FOUND]: 'Plano não encontrado',
  [ErrorCodes.USER_NOT_FOUND]: 'Usuário não encontrado',
  [ErrorCodes.PAYMENT_FAILED]: 'Falha no processamento do pagamento',
  [ErrorCodes.VALIDATION_ERROR]: 'Erro de validação',
  [ErrorCodes.INTERNAL_ERROR]: 'Erro interno do servidor',
}
