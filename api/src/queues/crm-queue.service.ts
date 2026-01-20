import { env } from '../config/index.js'
import { sendToQueue } from '../lib/sqs.js'
import { QueueMessageTypes, CrmSubscriptionPayload } from './queue.types.js'

// Envia notificação de nova assinatura para o CRM
export async function sendCrmSubscriptionCreated(
  payload: CrmSubscriptionPayload
): Promise<void> {
  await sendToQueue<CrmSubscriptionPayload>(env.SQS_CRM_QUEUE_URL, {
    type: QueueMessageTypes.CRM_SUBSCRIPTION_CREATED,
    payload,
  })
}
