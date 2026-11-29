import { NotFoundException, ServiceUnavailableException } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { UsersClient } from '../users/users.client';
import { PaymentsClient } from '../payments/payments.client';

describe('OrdersService', () => {
  const user = { id: 'user-1', email: 'elek@gmail.com', name: 'Teszt Elek', createdAt: '2026-11-22T10:00:00.000Z' };
  const dto = { item: 'Kávéfőző', amount: 24990 };
  const approved = { id: 'payment-1', orderId: 'x', amount: 24990, status: 'APPROVED' };
  const declined = { id: 'payment-2', orderId: 'x', amount: 24990, status: 'DECLINED', reason: 'INSUFFICIENT_FUNDS' };

  let usersClientMock: { getUser: jest.Mock };
  let paymentsClientMock: { pay: jest.Mock };
  let service: OrdersService;

  beforeEach(() => {
    usersClientMock = { getUser: jest.fn().mockResolvedValue(user) };
    paymentsClientMock = { pay: jest.fn().mockResolvedValue(approved) };
    service = new OrdersService(
      usersClientMock as unknown as UsersClient,
      paymentsClientMock as unknown as PaymentsClient,
    );
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('create', () => {
    it('sikeres fizetésnél PAID állapotú rendelést ad vissza, a fizetés azonosítójával', async () => {
      const order = await service.create('user-1', 'token-123', dto);

      expect(order.userId).toBe('user-1');
      expect(order.item).toBe('Kávéfőző');
      expect(order.amount).toBe(24990);
      expect(order.status).toBe('PAID');
      expect(order.paymentId).toBe('payment-1');
      expect(order.id).toMatch(/^[0-9a-f-]{36}$/);
    });

    it('a User Service-t a felhasználó azonosítójával és a tokennel kérdezi le', async () => {
      await service.create('user-1', 'token-123', dto);

      expect(usersClientMock.getUser).toHaveBeenCalledWith('user-1', 'token-123');
    });

    it('a fizetést a rendelés azonosítójával (idempotency key), az összeggel és a tokennel indítja', async () => {
      const order = await service.create('user-1', 'token-123', dto);

      expect(paymentsClientMock.pay).toHaveBeenCalledWith(order.id, 24990, 'token-123');
    });

    it('elutasított fizetésnél PAYMENT_FAILED állapotú lesz a rendelés', async () => {
      paymentsClientMock.pay.mockResolvedValue(declined);

      const order = await service.create('user-1', 'token-123', dto);

      expect(order.status).toBe('PAYMENT_FAILED');
    });

    it('ha a Payment Service nem elérhető, a rendelés létrejön CREATED állapotban', async () => {
      paymentsClientMock.pay.mockRejectedValue(new ServiceUnavailableException());

      const order = await service.create('user-1', 'token-123', dto);

      expect(order.status).toBe('CREATED');
      expect(service.findById(order.id, 'user-1')).toBe(order);
    });

    it('NotFoundException-t dob, ha a felhasználó nem létezik, és nem indít fizetést', async () => {
      usersClientMock.getUser.mockResolvedValue(null);

      await expect(service.create('user-1', 'token-123', dto)).rejects.toThrow(NotFoundException);
      expect(paymentsClientMock.pay).not.toHaveBeenCalled();
    });

    it('továbbadja a hibát, ha a User Service nem elérhető, és nem indít fizetést', async () => {
      usersClientMock.getUser.mockRejectedValue(new ServiceUnavailableException());

      await expect(service.create('user-1', 'token-123', dto)).rejects.toThrow(
        ServiceUnavailableException,
      );
      expect(paymentsClientMock.pay).not.toHaveBeenCalled();
    });
  });

  describe('retryPayment', () => {
    it('CREATED rendelésnél újra megpróbálja a fizetést, ugyanazzal az idempotency key-jel', async () => {
      paymentsClientMock.pay.mockRejectedValueOnce(new ServiceUnavailableException());
      const order = await service.create('user-1', 'token-123', dto);
      expect(order.status).toBe('CREATED');

      const retried = await service.retryPayment(order.id, 'user-1', 'token-123');

      expect(retried.status).toBe('PAID');
      expect(paymentsClientMock.pay).toHaveBeenCalledTimes(2);
      expect(paymentsClientMock.pay).toHaveBeenNthCalledWith(2, order.id, 24990, 'token-123');
    });

    it('már kifizetett rendelésnél nem indít új fizetést', async () => {
      const order = await service.create('user-1', 'token-123', dto);

      await service.retryPayment(order.id, 'user-1', 'token-123');

      expect(paymentsClientMock.pay).toHaveBeenCalledTimes(1);
    });

    it('más felhasználó rendelésénél 404-et dob', async () => {
      const order = await service.create('user-1', 'token-123', dto);

      await expect(service.retryPayment(order.id, 'masik-user', 'token-123')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('findById', () => {
    it('visszaadja a saját rendelést', async () => {
      const created = await service.create('user-1', 'token-123', dto);

      expect(service.findById(created.id, 'user-1')).toEqual(created);
    });

    it('más felhasználó rendelését nem adja ki (404, mintha nem is létezne)', async () => {
      const created = await service.create('user-1', 'token-123', dto);

      expect(() => service.findById(created.id, 'masik-user')).toThrow(NotFoundException);
    });

    it('NotFoundException-t dob ismeretlen azonosítóra', () => {
      expect(() => service.findById('nincs-ilyen', 'user-1')).toThrow(NotFoundException);
    });
  });
});