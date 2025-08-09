import { ApprovePaymentUseCase } from './approve-payment.usecase';

test('approve payment returns paymentId', async () => {
  const outbox = { insert: jest.fn().mockResolvedValue(undefined) } as any;
  const publisher = { publish: jest.fn().mockResolvedValue({ eventId: 'e', occurredAt: 't' }) } as any;
  const usecase = new ApprovePaymentUseCase(outbox, publisher);
  const result = await usecase.execute({ loanId: 'L1', amount: 10, currency: 'USD' });
  expect(result.paymentId).toBeDefined();
  expect(outbox.insert).toHaveBeenCalled();
  expect(publisher.publish).toHaveBeenCalled();
});

