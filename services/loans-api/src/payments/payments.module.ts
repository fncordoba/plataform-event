import { Module } from '@nestjs/common';
import { PaymentsController } from './presentation/payments.controller';
import { ApprovePaymentUseCase } from './application/approve-payment.usecase';
import { OutboxService } from './infrastructure/outbox.service';
import { EventsModule } from '@packages/events-sdk';
import { PaymentApprovedConsumer } from './interfaces/payment-approved.consumer';

@Module({
  imports: [
    EventsModule.forRoot({
      eventBusName: process.env.EVENT_BUS_NAME || 'corp-ar-loans-bus',
      endpoint: process.env.AWS_ENDPOINT,
      region: process.env.AWS_REGION || 'us-east-1',
      sqsQueueUrl: process.env.SQS_QUEUE_URL,
    }),
  ],
  controllers: [PaymentsController],
  providers: [ApprovePaymentUseCase, OutboxService, PaymentApprovedConsumer],
})
export class PaymentsModule {}

