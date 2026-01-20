import { prisma } from '../../../lib/index.js'
import type { UserPlan, SubscriptionStatus } from '@prisma/client'

// Tipos para criar e atualizar
export interface CreateUserPlanData {
  userId: string
  planId: string
  status: SubscriptionStatus
}

export interface UpdateUserPlanData {
  status?: SubscriptionStatus
  externalPaymentId?: string
}

// UserPlan com dados do plano incluídos
export interface UserPlanWithPlan extends UserPlan {
  plan: {
    id: string
    name: string
  }
}

export const userPlanRepository = {
  // Busca assinatura ativa do usuário
  async findActiveByUserId(userId: string): Promise<UserPlan | null> {
    return prisma.userPlan.findFirst({
      where: {
        userId,
        status: 'ACTIVE',
      },
    })
  },

  // Busca assinatura pendente do usuário
  async findPendingByUserId(userId: string): Promise<UserPlan | null> {
    return prisma.userPlan.findFirst({
      where: {
        userId,
        status: 'PENDING',
      },
    })
  },

  // Cria nova assinatura
  async create(data: CreateUserPlanData): Promise<UserPlan> {
    return prisma.userPlan.create({
      data,
    })
  },

  // Atualiza assinatura e retorna com dados do plano
  async update(id: string, data: UpdateUserPlanData): Promise<UserPlanWithPlan> {
    return prisma.userPlan.update({
      where: { id },
      data,
      include: {
        plan: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })
  },
}
