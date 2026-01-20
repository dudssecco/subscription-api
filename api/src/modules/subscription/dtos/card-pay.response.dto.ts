import type { ApiResponse } from '../../../shared/index.js'

// Dados retornados após pagamento bem-sucedido
export interface CardPayResponseData {
  subscriptionId: string
  planId: string
  planName: string
  status: 'ACTIVE'
  transactionId: string
  createdAt: string
}

// Response completo (segue padrão ApiResponse)
export type CardPayResponse = ApiResponse<CardPayResponseData>
