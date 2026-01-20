import { env } from '../config/index.js'
import { sendToQueue } from '../lib/sqs.js'
import { QueueMessageTypes, EmailSubscriptionPayload } from './queue.types.js'

// Envia solicitação de email de confirmação
export async function sendEmailSubscriptionConfirmation(
  payload: EmailSubscriptionPayload
): Promise<void> {
  await sendToQueue<EmailSubscriptionPayload>(env.SQS_EMAIL_QUEUE_URL, {
    type: QueueMessageTypes.EMAIL_SUBSCRIPTION_CONFIRMATION,
    payload,
  })
}
