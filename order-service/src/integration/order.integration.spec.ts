import { Test } from '@nestjs/testing';
import { INestApplication, ServiceUnavailableException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { AppModule } from '../app.module';
import { configureApp } from '../configure-app';
import { UsersClient } from '../users/users.client';
import { PaymentsClient } from '../payments/payments.client';

describe('Order Service – integrációs tesztek (HTTP)', () => {
  let app: INestApplication;
  let usersClient: { getUser: jest.Mock };
  let paymentsClient: { pay: jest.Mock };
  let tokenElek: string;
  let tokenBela: string;

  const elek = { id: 'user-elek', email: 'elek@example.com', name: 'Elek', createdAt: '2026-11-29T10:00:00.000Z' };
  const order = { item: 'Könyv', amount: 5000 };

  beforeEach(async () => {
    usersClient = { getUser: jest.fn().mockResolvedValue(elek) };
    paymentsClient = {
      pay: jest.fn().mockImplementation(async (orderId: string, amount: number) => ({
        id: 'payment-1',
        orderId,
        amount,
        status: 'APPROVED',
      })),
    };

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(UsersClient).useValue(usersClient)
      .overrideProvider(PaymentsClient).useValue(paymentsClient)
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    const jwt = moduleRef.get(JwtService);
    tokenElek = jwt.sign({ sub: 'user-elek', email: 'elek@example.com' });
    tokenBela = jwt.sign({ sub: 'user-bela', email: 'bela@example.com' });

    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(async () => {
    await app.close();
    jest.restoreAllMocks();
  });

  function postOrder(token: string, body: object = order) {
    return request(app.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${token}`)
      .send(body);
  }

  it('GET /health – 200', async () => {
    await request(app.getHttpServer()).get('/health').expect(200);
  });

  it('POST /orders – token nélkül: 401, a User Service-t meg sem hívja', async () => {
    await request(app.getHttpServer()).post('/orders').send(order).expect(401);
    expect(usersClient.getUser).not.toHaveBeenCalled();
  });

  it('POST /orders – érvénytelen összeg: 400, fizetés nem indul', async () => {
    await postOrder(tokenElek, { item: 'Könyv', amount: -5 }).expect(400);
    expect(paymentsClient.pay).not.toHaveBeenCalled();
  });

  it('POST /orders – userId a törzsben: 400 (más nevében nem lehet rendelni)', async () => {
    await postOrder(tokenElek, { ...order, userId: 'user-bela' }).expect(400);
  });

  it('POST /orders – jóváhagyott fizetés: 201, PAID, a rendelés id-je az idempotencia-kulcs', async () => {
    const res = await postOrder(tokenElek).expect(201);

    expect(res.body).toMatchObject({ userId: 'user-elek', item: 'Könyv', amount: 5000, status: 'PAID', paymentId: 'payment-1' });
    expect(usersClient.getUser).toHaveBeenCalledWith('user-elek', tokenElek);
    expect(paymentsClient.pay).toHaveBeenCalledWith(res.body.id, 5000, tokenElek);
  });

  it('POST /orders – elutasított fizetés: 201, PAYMENT_FAILED', async () => {
    paymentsClient.pay.mockResolvedValueOnce({ id: 'payment-2', orderId: 'x', amount: 5000, status: 'DECLINED', reason: 'INSUFFICIENT_FUNDS' });
    const res = await postOrder(tokenElek).expect(201);
    expect(res.body.status).toBe('PAYMENT_FAILED');
  });

  it('POST /orders – Payment Service nem elérhető: 201, a rendelés CREATED állapotban megmarad', async () => {
    paymentsClient.pay.mockRejectedValueOnce(new ServiceUnavailableException('Payment service unavailable'));
    const res = await postOrder(tokenElek).expect(201);
    expect(res.body.status).toBe('CREATED');

    await request(app.getHttpServer())
      .get(`/orders/${res.body.id}`)
      .set('Authorization', `Bearer ${tokenElek}`)
      .expect(200)
      .expect((r) => expect(r.body.status).toBe('CREATED'));
  });

  it('POST /orders – nem létező felhasználó: 404, fizetés nem indul', async () => {
    usersClient.getUser.mockResolvedValueOnce(null);
    await postOrder(tokenElek).expect(404);
    expect(paymentsClient.pay).not.toHaveBeenCalled();
  });

  it('POST /orders – User Service nem elérhető: 503', async () => {
    usersClient.getUser.mockRejectedValueOnce(new ServiceUnavailableException('User service unavailable'));
    await postOrder(tokenElek).expect(503);
  });

  it('GET /orders/:id – más rendelése: 404 (IDOR ellen), a sajátja: 200', async () => {
    const res = await postOrder(tokenElek).expect(201);

    await request(app.getHttpServer())
      .get(`/orders/${res.body.id}`)
      .set('Authorization', `Bearer ${tokenBela}`)
      .expect(404);

    await request(app.getHttpServer())
      .get(`/orders/${res.body.id}`)
      .set('Authorization', `Bearer ${tokenElek}`)
      .expect(200);
  });

  it('POST /orders/:id/pay – kiesés után újrafizetés: 200, PAID, ugyanazzal a kulccsal', async () => {
    paymentsClient.pay.mockRejectedValueOnce(new ServiceUnavailableException('Payment service unavailable'));
    const created = await postOrder(tokenElek).expect(201);
    expect(created.body.status).toBe('CREATED');

    const retried = await request(app.getHttpServer())
      .post(`/orders/${created.body.id}/pay`)
      .set('Authorization', `Bearer ${tokenElek}`)
      .expect(200);

    expect(retried.body.status).toBe('PAID');
    expect(paymentsClient.pay).toHaveBeenCalledTimes(2);
    expect(paymentsClient.pay).toHaveBeenNthCalledWith(1, created.body.id, 5000, tokenElek);
    expect(paymentsClient.pay).toHaveBeenNthCalledWith(2, created.body.id, 5000, tokenElek);
  });

  it('POST /orders/:id/pay – már kifizetett rendelés: 200, nincs új fizetési hívás', async () => {
    const res = await postOrder(tokenElek).expect(201);

    await request(app.getHttpServer())
      .post(`/orders/${res.body.id}/pay`)
      .set('Authorization', `Bearer ${tokenElek}`)
      .expect(200);

    expect(paymentsClient.pay).toHaveBeenCalledTimes(1);
  });

  it('POST /orders – hamis tokennel: 401', async () => {
    await postOrder('ez.nem.valodi-token').expect(401);
    expect(usersClient.getUser).not.toHaveBeenCalled();
  });
});