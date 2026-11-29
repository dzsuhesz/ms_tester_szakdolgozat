import { BadGatewayException, Injectable, ServiceUnavailableException } from '@nestjs/common';

export interface PaymentDto {
  id: string;
  orderId: string;
  amount: number;
  status: 'APPROVED' | 'DECLINED';
  reason?: string;
}

@Injectable()
export class PaymentsClient {
  private baseUrl = process.env.PAYMENT_SERVICE_URL || 'http://localhost:3003';

  async pay(orderId: string, amount: number, token: string): Promise<PaymentDto> {
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}/payments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'Idempotency-Key': orderId,
        },
        body: JSON.stringify({ orderId, amount }),
        signal: AbortSignal.timeout(3000),
      });
    } catch {
      throw new ServiceUnavailableException('Payment service unavailable');
    }

    if (!response.ok) {
      throw new BadGatewayException(`Payment service error: ${response.status}`);
    }
    return (await response.json()) as PaymentDto;
  }
}