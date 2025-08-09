import { Injectable } from '@nestjs/common';
import { SubscribeEvent } from '@packages/events-sdk';

@Injectable()
export class PaymentApprovedConsumer {
  @SubscribeEvent('corp.ar.loans.payment_approved.v1')
  async handle(payload: any, headers: any) {
    // Idempotencia por eventId se haría chequeando tabla de proyecciones (omitido en MVP)
    console.log('Procesando payment_approved', headers?.eventId, payload?.paymentId);
    // Actualizar proyección loan_projections (MVP omitido)
  }
}

