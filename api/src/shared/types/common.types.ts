// Resposta de sucesso - T é o tipo do dado retornado
export interface ApiResponse<T> {
  success: true
  data: T
}

// Resposta de erro
export interface ApiErrorResponse {
  success: false
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}

// Resposta paginada (para listagens)
export interface PaginatedResponse<T> {
  success: true
  data: T[]
  meta: {
    total: number
    page: number
    limit: number
    totalPages: number
  }
}
