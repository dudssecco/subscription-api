import { z } from 'zod'

// Validação do cartão
export const cardSchema = z.object({
  number: z
    .string()
    .min(13)
    .max(19)
    .regex(/^\d+$/, 'Número do cartão deve conter apenas dígitos'),

  cvv: z
    .string()
    .min(3)
    .max(4)
    .regex(/^\d+$/, 'CVV deve conter apenas dígitos'),

  expiryMonth: z
    .string()
    .length(2)
    .regex(/^(0[1-9]|1[0-2])$/, 'Mês inválido (01-12)'),

  expiryYear: z
    .string()
    .length(2)
    .regex(/^\d{2}$/, 'Ano deve ter 2 dígitos'),

  holderName: z.string().min(2).max(100),
})

// Validação do request completo
export const cardPayRequestSchema = z.object({
  planId: z.uuid('ID do plano inválido'),
  card: cardSchema,
})

// Tipos gerados do schema
export type CardPayRequest = z.infer<typeof cardPayRequestSchema>
export type CardData = z.infer<typeof cardSchema>
