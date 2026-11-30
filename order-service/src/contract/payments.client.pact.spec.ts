import path from 'path';
import { BadGatewayException } from '@nestjs/common';
import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import { PaymentsClient } from '../payments/payments.client';

const { like, integer, regex } = MatchersV3;

const provider = new PactV3({
  consumer: 'order-service',
  provider: 'payment-service',
  dir: path.resolve(process.cwd(), '..', 'pacts'),
  logLevel: 'warn',
});

const headers = (key: string) => ({
  'Content-Type': 'application/json',
  Authorization: regex('^Bearer .+$', 'Bearer test-token'),
  'Idempotency-Key': regex('.+', key),
});
const jsonResponse = { 'Content-Type': regex('application/json.*', 'application/json; charset=utf-8') };

describe('PaymentsClient – contract teszt (consumer oldal)', () => {
  afterEach(() => {
    delete process.env.PAYMENT_SERVICE_URL;
  });


  it('POST /payments – jóváhagyott fizetés: 201, APPROVED', async () => {
    provider
      .uponReceiving('egy 100 000 Ft alatti fizetés')
      .withRequest({
        method: 'POST',
        path: '/payments',
        headers: headers('order-1'),
        body: { orderId: like('order-1'), amount: integer(5000) },
      })
      .willRespondWith({
        status: 201,
        headers: jsonResponse,
        body: {
          id: like('payment-1'),
          orderId: like('order-1'),
          amount: integer(5000),
          status: 'APPROVED',
        },
      });

    await provider.executeTest(async (mockServer) => {
      process.env.PAYMENT_SERVICE_URL = mockServer.url;
      const client = new PaymentsClient();

      const payment = await client.pay('order-1', 5000, 'test-token');

      expect(payment).toMatchObject({ id: 'payment-1', status: 'APPROVED' });
    });
  });

  it('POST /payments – fedezethiány: 201, DECLINED, indokkal', async () => {
    provider
      .uponReceiving('egy 100 000 Ft feletti fizetés')
      .withRequest({
        method: 'POST',
        path: '/payments',
        headers: headers('order-2'),
        body: { orderId: like('order-2'), amount: integer(150000) },
      })
      .willRespondWith({
        status: 201,
        headers: jsonResponse,
        body: {
          id: like('payment-2'),
          orderId: like('order-2'),
          amount: integer(150000),
          status: 'DECLINED',
          reason: like('INSUFFICIENT_FUNDS'),
        },
      });

    await provider.executeTest(async (mockServer) => {
      process.env.PAYMENT_SERVICE_URL = mockServer.url;
      const client = new PaymentsClient();

      const payment = await client.pay('order-2', 150000, 'test-token');

      expect(payment.status).toBe('DECLINED');
    });
  });

  it('POST /payments – a bank nem elérhető: 502, a kliens BadGatewayException-t dob', async () => {
    provider
      .uponReceiving('egy fizetés, amikor a bank nem elérhető')
      .withRequest({
        method: 'POST',
        path: '/payments',
        headers: headers('order-3'),
        body: { orderId: like('order-3'), amount: 99999 },
      })
      .willRespondWith({ status: 502 });

    await provider.executeTest(async (mockServer) => {
      process.env.PAYMENT_SERVICE_URL = mockServer.url;
      const client = new PaymentsClient();

      await expect(client.pay('order-3', 99999, 'test-token')).rejects.toBeInstanceOf(BadGatewayException);
    });
  });
});