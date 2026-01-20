import 'dotenv/config'
import { prisma } from '../src/lib/prisma.js'

async function main() {
  console.log('Populando banco de dados...')

  // Usuário de teste
  const testUser = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      id: '550e8400-e29b-41d4-a716-446655440000',
      name: 'Usuário Teste',
      email: 'test@example.com',
    },
  })
  console.log('Usuário criado:', testUser.id)

  // Plano básico
  const basicPlan = await prisma.plan.upsert({
    where: { id: '660e8400-e29b-41d4-a716-446655440001' },
    update: {},
    create: {
      id: '660e8400-e29b-41d4-a716-446655440001',
      name: 'Plano Básico',
      startDate: new Date(),
      finishDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
    },
  })
  console.log('Plano criado:', basicPlan.id)

  // Plano premium
  const premiumPlan = await prisma.plan.upsert({
    where: { id: '660e8400-e29b-41d4-a716-446655440002' },
    update: {},
    create: {
      id: '660e8400-e29b-41d4-a716-446655440002',
      name: 'Plano Premium',
      startDate: new Date(),
      finishDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      status: 'ACTIVE',
    },
  })
  console.log('Plano criado:', premiumPlan.id)

  console.log('Seed finalizado!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
