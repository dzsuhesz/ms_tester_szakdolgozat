import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { UsersClient } from '../users/users.client';
import { PaymentsClient } from '../payments/payments.client';
import { CreateOrderDto } from './create-order.dto';
import { Order } from './order.entity';

@Injectable()
export class OrdersService {
  private orders = new Map<string, Order>();

  constructor(
    private usersClient: UsersClient,
    private paymentsClient: PaymentsClient,
  ) {}

  async create(userId: string, token: string, dto: CreateOrderDto): Promise<Order> {
    const user = await this.usersClient.getUser(userId, token);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const order: Order = {
      id: randomUUID(),
      userId: userId,
      item: dto.item,
      amount: dto.amount,
      status: 'CREATED',
      createdAt: new Date(),
    };
    this.orders.set(order.id, order);

    await this.tryToPay(order, token);
    return order;
  }

  async retryPayment(id: string, userId: string, token: string): Promise<Order> {
    const order = this.findById(id, userId);
    if (order.status === 'CREATED') {
      await this.tryToPay(order, token);
    }
    return order;
  }

  findById(id: string, userId: string): Order {
    const order = this.orders.get(id);
    if (!order || order.userId !== userId) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  private async tryToPay(order: Order, token: string): Promise<void> {
    try {
      const payment = await this.paymentsClient.pay(order.id, order.amount, token);
      order.paymentId = payment.id;
      order.status = payment.status === 'APPROVED' ? 'PAID' : 'PAYMENT_FAILED';
    } catch (error) {
      console.warn(`[order-service] fizetés sikertelen (${order.id}): ${(error as Error).message}`);
    }
  }
}