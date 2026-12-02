import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import request from 'supertest';
import { AppModule } from '../app.module';
import { configureApp } from '../configure-app';
import { PaymentProvider } from '../payments/payment-provider';

describe('Payment Service – integrációs tesztek (HTTP)', () => {
  let app: INestApplication;
  let chargeSpy: jest.SpyInstance;
  let provider: PaymentProvider;
  let tokenElek: string;
  let tokenBela: string;

  const payment = { orderId: 'order-1', amount: 5000 };

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    const jwt = moduleRef.get(JwtService);
    tokenElek = jwt.sign({ sub: 'user-elek', email: 'elek@example.com' });
    tokenBela = jwt.sign({ sub: 'user-bela', email: 'bela@example.com' });

    provider = moduleRef.get(PaymentProvider);
    chargeSpy = jest.spyOn(provider, 'charge');
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(async () => {
    await app.close();
    jest.restoreAllMocks();
  });

  function pay(token: string, key: string | null, body: object = payment) {
    const req = request(app.getHttpServer())
      .post('/payments')
      .set('Authorization', `Bearer ${token}`);
    if (key) {
      req.set('Idempotency-Key', key);
    }
    return req.send(body);
  }

  it('GET /health – 200', async () => {
    await request(app.getHttpServer()).get('/health').expect(200);
  });

  it('POST /payments – token nélkül: 401, a bankot meg sem hívja', async () => {
    await request(app.getHttpServer()).post('/payments').set('Idempotency-Key', 'k1').send(payment).expect(401);
    expect(chargeSpy).not.toHaveBeenCalled();
  });

  it('POST /payments – hamis tokennel: 401', async () => {
    await pay('ez.nem.valodi-token', 'k1').expect(401);
  });

  it('POST /payments – Idempotency-Key nélkül: 400, a bankot meg sem hívja', async () => {
    await pay(tokenElek, null).expect(400);
    expect(chargeSpy).not.toHaveBeenCalled();
  });

  it('POST /payments – érvénytelen összeg: 400', async () => {
    await pay(tokenElek, 'k1', { orderId: 'order-1', amount: 0 }).expect(400);
  });

  it('POST /payments – ismeretlen mező (status): 400 (mass assignment ellen)', async () => {
    await pay(tokenElek, 'k1', { ...payment, status: 'APPROVED' }).expect(400);
  });

  it('POST /payments – jóváhagyott fizetés: 201, a userId a tokenből jön', async () => {
    const res = await pay(tokenElek, 'k1').expect(201);
    expect(res.body).toMatchObject({ orderId: 'order-1', amount: 5000, result: 'APPROVED', userId: 'user-elek' });
    expect(chargeSpy).toHaveBeenCalledTimes(1);
  });

  it('POST /payments – 100 000 Ft felett: 201, DECLINED (üzleti elutasítás, nem hiba)', async () => {
    const res = await pay(tokenElek, 'k1', { orderId: 'order-1', amount: 150000 }).expect(201);
    expect(res.body).toMatchObject({ result: 'DECLINED', reason: 'INSUFFICIENT_FUNDS' });
  });

  it('idempotencia – ugyanaz a kulcs kétszer: ugyanaz a fizetés, egyetlen terhelés', async () => {
    const first = await pay(tokenElek, 'k1').expect(201);
    const second = await pay(tokenElek, 'k1').expect(201);
    expect(second.body.id).toBe(first.body.id);
    expect(chargeSpy).toHaveBeenCalledTimes(1);
  });

  it('idempotencia – ugyanaz a kulcs más összeggel: 422', async () => {
    await pay(tokenElek, 'k1').expect(201);
    await pay(tokenElek, 'k1', { orderId: 'order-1', amount: 9000 }).expect(422);
    expect(chargeSpy).toHaveBeenCalledTimes(1);
  });

  it('idempotencia – a kulcs felhasználónként értendő: Béla ugyanazzal a kulccsal saját fizetést kap', async () => {
    const elek = await pay(tokenElek, 'k1').expect(201);
    const bela = await pay(tokenBela, 'k1').expect(201);
    expect(bela.body.id).not.toBe(elek.body.id);
    expect(bela.body.userId).toBe('user-bela');
    expect(chargeSpy).toHaveBeenCalledTimes(2);
  });

    it('idempotencia – három egyidejű kérés ugyanazzal a kulccsal: egyetlen terhelés', async () => {
    await app.listen(0);

    const realCharge = PaymentProvider.prototype.charge; // az EREDETI metódus, nem a spy
    chargeSpy.mockImplementation(async (amount: number) => {
      await new Promise((resolve) => setTimeout(resolve, 50)); // lassú bank: széles versenyablak
      return realCharge.call(provider, amount);
    });

    const [a, b, c] = await Promise.all([pay(tokenElek, 'k1'), pay(tokenElek, 'k1'), pay(tokenElek, 'k1')]);

    expect([a.status, b.status, c.status]).toEqual([201, 201, 201]);
    expect(b.body.id).toBe(a.body.id);
    expect(c.body.id).toBe(a.body.id);
    expect(chargeSpy).toHaveBeenCalledTimes(1);
  });

  it('bankhiba: 502, utána ugyanazzal a kulccsal újrapróbálható, és ekkor újra terhel', async () => {
    chargeSpy.mockRejectedValueOnce(new Error('Provider outage'));

    await pay(tokenElek, 'k1').expect(502);
    const retry = await pay(tokenElek, 'k1').expect(201);

    expect(retry.body.result).toBe('APPROVED');
    expect(chargeSpy).toHaveBeenCalledTimes(2);
  });

    it('valódi bankkiesés (99 999 Ft): 502', async () => {
    await pay(tokenElek, 'k1', { orderId: 'order-1', amount: 99999 }).expect(502);
  });
});