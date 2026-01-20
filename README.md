# Subscription API

API de pagamento de assinatura construída com Fastify, Prisma, Redis e SQS.

## Tecnologias

- **Fastify** - Framework web
- **Prisma** - ORM para PostgreSQL
- **Redis** - Cache e controle de rate limit
- **AWS SQS** - Filas de mensagens (LocalStack para dev)
- **Zod** - Validação de dados
- **TypeScript** - Tipagem estática

## Estrutura do Projeto

```
api/src/
├── config/              # Configurações e variáveis de ambiente
├── shared/
│   ├── types/           # Tipos comuns (ApiResponse, etc)
│   └── errors/          # Classes de erro customizadas
├── lib/                 # Clientes externos (Prisma, Redis, SQS)
├── queues/              # Serviços de fila (CRM, Email)
├── modules/subscription/
│   ├── dtos/            # Validação de entrada/saída
│   ├── repositories/    # Acesso ao banco de dados
│   ├── cache/           # Operações de cache
│   ├── subscription.service.ts
│   ├── subscription.controller.ts
│   └── subscription.routes.ts
└── server.ts            # Bootstrap do Fastify
```

## Pré-requisitos

- Node.js 20+
- Docker e Docker Compose
- npm

## Instalação

```bash
# Instalar dependências
npm install

# Subir infraestrutura (Postgres, Redis, LocalStack)
docker-compose up -d

# Criar filas no LocalStack
docker exec subscription-localstack awslocal sqs create-queue --queue-name crm-dlq
docker exec subscription-localstack awslocal sqs create-queue --queue-name email-dlq
docker exec subscription-localstack awslocal sqs create-queue --queue-name crm-queue
docker exec subscription-localstack awslocal sqs create-queue --queue-name email-queue

# Gerar Prisma Client
npm run db:generate

# Rodar migrations
npm run db:migrate

# Popular banco com dados de teste
npm run db:seed

# Iniciar servidor
npm run dev
```

## Variáveis de Ambiente

Criar arquivo `.env` na raiz:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/subscription_db?schema=public"
REDIS_URL="redis://localhost:6379"
AWS_REGION="us-east-1"
SQS_CRM_QUEUE_URL="http://localhost:4566/000000000000/crm-queue"
SQS_EMAIL_QUEUE_URL="http://localhost:4566/000000000000/email-queue"
PORT=3000
NODE_ENV="development"
```

## Endpoints

### POST /api/v2/subscription/card-pay

Processa pagamento de assinatura com cartão.

**Headers:**
```
Content-Type: application/json
X-User-Id: <uuid>
```

**Body:**
```json
{
  "planId": "uuid",
  "card": {
    "number": "4111111111111111",
    "cvv": "123",
    "expiryMonth": "12",
    "expiryYear": "25",
    "holderName": "John Doe"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "subscriptionId": "uuid",
    "planId": "uuid",
    "planName": "Plano Básico",
    "status": "ACTIVE",
    "transactionId": "txn_123456",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### GET /health

Health check do servidor.

## Fluxo de Negócio

1. Verifica se usuário já tem plano ativo (cache → DB)
2. Verifica se tem pagamento pendente (cache → DB)
3. Verifica limite de 25.000 assinaturas por janela de 5 minutos
4. Valida se plano existe
5. Cria assinatura como PENDING
6. Processa pagamento
7. Atualiza para ACTIVE
8. Envia mensagens para filas (CRM e Email)
9. Retorna sucesso

## Scripts

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia servidor em modo desenvolvimento |
| `npm run build` | Compila TypeScript |
| `npm run db:generate` | Gera Prisma Client |
| `npm run db:migrate` | Roda migrations |
| `npm run db:seed` | Popula banco com dados de teste |
| `npm run db:studio` | Abre Prisma Studio |

## Testando

```bash
# Criar assinatura
curl -X POST http://localhost:3000/api/v2/subscription/card-pay \
  -H "Content-Type: application/json" \
  -H "X-User-Id: 550e8400-e29b-41d4-a716-446655440000" \
  -d '{
    "planId": "660e8400-e29b-41d4-a716-446655440001",
    "card": {
      "number": "4111111111111111",
      "cvv": "123",
      "expiryMonth": "12",
      "expiryYear": "25",
      "holderName": "John Doe"
    }
  }'

# Verificar filas
docker exec subscription-localstack awslocal sqs receive-message \
  --queue-url http://localhost:4566/000000000000/crm-queue
```

## Licença

ISC
