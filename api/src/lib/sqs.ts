import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs'
import { env } from '../config/index.js'

// Cliente SQS (LocalStack)
export const sqsClient = new SQSClient({
  region: env.AWS_REGION,
  ...(env.NODE_ENV === 'development' && {
    endpoint: 'http://localhost:4566', // LocalStack
    credentials: {
      accessKeyId: 'test',
      secretAccessKey: 'test',
    },
  }),
})

// Tipo genérico de mensagem - T é o payload específico
export interface QueueMessage<T = Record<string, unknown>> {
  type: string        // Ex: "CRM_SUBSCRIPTION_CREATED"
  payload: T          // Dados específicos da mensagem
  timestamp: string   // Quando foi enviada
}

// Função genérica para enviar mensagem para qualquer fila
export async function sendToQueue<T>(
  queueUrl: string,
  message: Omit<QueueMessage<T>, 'timestamp'>
): Promise<void> {
  const fullMessage: QueueMessage<T> = {
    ...message,
    timestamp: new Date().toISOString(),
  }

  const command = new SendMessageCommand({
    QueueUrl: queueUrl,
    MessageBody: JSON.stringify(fullMessage),
  })

  try {
    await sqsClient.send(command)
    console.log(`Mensagem enviada para ${queueUrl}:`, message.type)
  } catch (error) {
    console.error(`Falha ao enviar mensagem para ${queueUrl}:`, error)
    throw error
  }
}
