// Tipos de mensagens que existem no sistema
export const QueueMessageTypes = {
  CRM_SUBSCRIPTION_CREATED: 'CRM_SUBSCRIPTION_CREATED',
  EMAIL_SUBSCRIPTION_CONFIRMATION: 'EMAIL_SUBSCRIPTION_CONFIRMATION',
} as const

export type QueueMessageType = (typeof QueueMessageTypes)[keyof typeof QueueMessageTypes]

// Payload da mensagem para o CRM
export interface CrmSubscriptionPayload {
  userId: string
  planId: string
  planName: string
  subscriptionId: string
  transactionId: string
}

// Payload da mensagem para o Email
export interface EmailSubscriptionPayload {
  userId: string
  userEmail: string
  planName: string
  subscriptionId: string
}
