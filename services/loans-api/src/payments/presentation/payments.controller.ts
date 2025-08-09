import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApprovePaymentUseCase } from '../application/approve-payment.usecase';

@ApiTags('payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly approvePayment: ApprovePaymentUseCase) {}

  @Post('approve')
  async approve(@Body() body: { loanId: string; amount: number; currency: string }) {
    const result = await this.approvePayment.execute(body);
    return { ok: true, paymentId: result.paymentId };
  }
}

