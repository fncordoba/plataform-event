#!/usr/bin/env bash
set -euo pipefail

AWS="aws --endpoint-url=http://localhost:4566 --region us-east-1 --output json"

BUS_NAME=${EVENT_BUS_NAME:-corp-ar-loans-bus}
QUEUE_NAME=${SQS_QUEUE_NAME:-loans-payments-queue}

echo "Creando EventBridge bus: $BUS_NAME"
$AWS events create-event-bus --name "$BUS_NAME" || true

echo "Creando SQS queue: $QUEUE_NAME"
QUEUE_URL=$($AWS sqs create-queue --queue-name "$QUEUE_NAME" | jq -r .QueueUrl)

echo "Creando regla y target"
RULE_NAME=payments-approved-rule
$AWS events put-rule --name "$RULE_NAME" --event-bus-name "$BUS_NAME" --event-pattern '{"detail-type":["corp.ar.loans.payment_approved.v1"]}'

QUEUE_ARN=$($AWS sqs get-queue-attributes --queue-url "$QUEUE_URL" --attribute-names QueueArn | jq -r .Attributes.QueueArn)

TARGET_INPUT_TRANSFORMATIONS='{
  "InputPath": "$.detail",
  "InputTemplate": "<input>"
}'

$AWS events put-targets --rule "$RULE_NAME" --event-bus-name "$BUS_NAME" --targets "Id"="sqs-target","Arn"="$QUEUE_ARN"

echo "Seed completado. Exporta variables para el servicio:"
echo "export AWS_ENDPOINT=http://localhost:4566"
echo "export EVENT_BUS_NAME=$BUS_NAME"
echo "export SQS_QUEUE_URL=$QUEUE_URL"

