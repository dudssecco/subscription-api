// Tipos do gateway de pagamento
interface PaymentRequest {
  userId: string
  planId: string
  amount: number
}

interface PaymentResponse {
  success: boolean
  transactionId: string
  message: string
}

// Mock do gateway - sempre retorna sucesso
export async function processPayment(data: PaymentRequest): Promise<PaymentResponse> {
  // Simula delay de processamento
  await new Promise((resolve) => setTimeout(resolve, 100))

  return {
    success: true,
    transactionId: `txn_${Date.now()}_${Math.random().toString(36).substring(7)}`,
    message: 'Pagamento processado com sucesso',
  }
}
