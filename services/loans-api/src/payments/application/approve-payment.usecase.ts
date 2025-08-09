import { Injectable } from '@nestjs/common';
import { OutboxService } from '../infrastructure/outbox.service';
import { EventPublisher } from '@packages/events-sdk';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ApprovePaymentUseCase {
  constructor(private readonly outbox: OutboxService, private readonly publisher: EventPublisher) {}

  async execute(input: { loanId: string; amount: number; currency: string }): Promise<{ paymentId: string }> {
    const paymentId = uuidv4();
    // Persistencia de dominio simplificada (omitido) y uso de outbox
    await this.outbox.insert({
      type: 'corp.ar.loans.payment_approved.v1',
      source: 'loans-api',
      payload: {
        paymentId,
        loanId: input.loanId,
        amount: input.amount,
        currency: input.currency,
      },
    });
    // Para el MVP, publicamos inmediatamente (además del outbox)
    await this.publisher.publish('corp.ar.loans.payment_approved.v1', 'loans-api', {
      paymentId,
      loanId: input.loanId,
      amount: input.amount,
      currency: input.currency,
    });
    return { paymentId };
  }
}

