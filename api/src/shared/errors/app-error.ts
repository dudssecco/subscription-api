import { ErrorCode, ErrorMessages } from './error-codes.js'

// Classe base - todos os erros 
export class AppError extends Error {
  public readonly code: ErrorCode
  public readonly statusCode: number
  public readonly details?: Record<string, unknown>

  constructor(code: ErrorCode, statusCode: number, details?: Record<string, unknown>) {
    super(ErrorMessages[code]) // message vem do error-codes.ts
    this.code = code
    this.statusCode = statusCode
    this.details = details
    this.name = 'AppError'
  }
}

// 404 - Recurso não encontrado
export class NotFoundError extends AppError {
  constructor(code: ErrorCode, details?: Record<string, unknown>) {
    super(code, 404, details)
    this.name = 'NotFoundError'
  }
}

// 409 - Conflito (ex: já existe plano ativo)
export class ConflictError extends AppError {
  constructor(code: ErrorCode, details?: Record<string, unknown>) {
    super(code, 409, details)
    this.name = 'ConflictError'
  }
}

// 429 - Limite excedido
export class LimitExceededError extends AppError {
  constructor(code: ErrorCode, details?: Record<string, unknown>) {
    super(code, 429, details)
    this.name = 'LimitExceededError'
  }
}

// 400 - Erro de validação
export class ValidationError extends AppError {
  constructor(details?: Record<string, unknown>) {
    super('VALIDATION_ERROR', 400, details)
    this.name = 'ValidationError'
  }
}

// 402 - Pagamento falhou
export class PaymentError extends AppError {
  constructor(details?: Record<string, unknown>) {
    super('PAYMENT_FAILED', 402, details)
    this.name = 'PaymentError'
  }
}
