import { BadGatewayException, ServiceUnavailableException } from '@nestjs/common';
import { PaymentsClient } from './payments.client';

describe('PaymentsClient', () => {
  let client: PaymentsClient;
  let fetchMock: jest.SpyInstance;

  beforeEach(() => {
    client = new PaymentsClient();
    fetchMock = jest.spyOn(global, 'fetch');
  });

  afterEach(() => {
    fetchMock.mockRestore();
  });

  it('sikeres válasznál visszaadja a fizetést', async () => {
    const payment = { id: 'payment-1', orderId: 'order-1', amount: 24990, status: 'APPROVED' };
    fetchMock.mockResolvedValue(new Response(JSON.stringify(payment), { status: 201 }));

    expect(await client.pay('order-1', 24990, 'token-123')).toEqual(payment);
  });

  it('POST-tal, tokennel, és a rendelés azonosítójával mint Idempotency-Key küldi a kérést', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 201 }));

    await client.pay('order-1', 24990, 'token-123');

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('http://localhost:3003/payments');
    expect(options.method).toBe('POST');
    expect(options.headers.Authorization).toBe('Bearer token-123');
    expect(options.headers['Idempotency-Key']).toBe('order-1');
    expect(JSON.parse(options.body)).toEqual({ orderId: 'order-1', amount: 24990 });
  });

  it('ha a Payment Service nem elérhető (vagy időtúllépés), ServiceUnavailableException-t dob (503)', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));

    await expect(client.pay('order-1', 24990, 'token-123')).rejects.toThrow(ServiceUnavailableException);
  });

  it('hibás válasznál (pl. 502) BadGatewayException-t dob', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 502 }));

    await expect(client.pay('order-1', 24990, 'token-123')).rejects.toThrow(BadGatewayException);
  });
});