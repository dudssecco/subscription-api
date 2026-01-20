import { prisma } from '../../../lib/index.js'
import type { Plan } from '@prisma/client'

export const planRepository = {
  // Busca plano por ID
  async findById(id: string): Promise<Plan | null> {
    return prisma.plan.findUnique({
      where: { id },
    })
  },

  // Busca plano ativo por ID
  async findActiveById(id: string): Promise<Plan | null> {
    return prisma.plan.findFirst({
      where: {
        id,
        status: 'ACTIVE',
      },
    })
  },
}
