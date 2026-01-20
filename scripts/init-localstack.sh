#!/bin/bash

ENDPOINT_URL="http://localhost:4566"
ACCOUNT_ID="000000000000"
REGION="us-east-1"

echo "Criando filas SQS no LocalStack..."

# Cria DLQs (Dead Letter Queues) primeiro
aws --endpoint-url=$ENDPOINT_URL sqs create-queue \
  --queue-name crm-dlq \
  --region $REGION \
  --no-cli-pager

aws --endpoint-url=$ENDPOINT_URL sqs create-queue \
  --queue-name email-dlq \
  --region $REGION \
  --no-cli-pager

# ARNs das DLQs
CRM_DLQ_ARN="arn:aws:sqs:${REGION}:${ACCOUNT_ID}:crm-dlq"
EMAIL_DLQ_ARN="arn:aws:sqs:${REGION}:${ACCOUNT_ID}:email-dlq"

# Cria filas principais com redrive policy (envia para DLQ após 5 falhas)
aws --endpoint-url=$ENDPOINT_URL sqs create-queue \
  --queue-name crm-queue \
  --region $REGION \
  --attributes "{\"RedrivePolicy\":\"{\\\"deadLetterTargetArn\\\":\\\"${CRM_DLQ_ARN}\\\",\\\"maxReceiveCount\\\":\\\"5\\\"}\"}" \
  --no-cli-pager

aws --endpoint-url=$ENDPOINT_URL sqs create-queue \
  --queue-name email-queue \
  --region $REGION \
  --attributes "{\"RedrivePolicy\":\"{\\\"deadLetterTargetArn\\\":\\\"${EMAIL_DLQ_ARN}\\\",\\\"maxReceiveCount\\\":\\\"5\\\"}\"}" \
  --no-cli-pager

echo ""
echo "Filas criadas:"
echo "  CRM:   ${ENDPOINT_URL}/${ACCOUNT_ID}/crm-queue"
echo "  Email: ${ENDPOINT_URL}/${ACCOUNT_ID}/email-queue"
echo ""
aws --endpoint-url=$ENDPOINT_URL sqs list-queues --region $REGION --no-cli-pager
