import { PaymentProvider } from './payment-provider';

describe('PaymentProvider (mock szolgáltató)', () => {
  const provider = new PaymentProvider();

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('100 000 Ft-ig jóváhagyja a terhelést', async () => {
    expect(await provider.charge(100000)).toEqual({ approved: true });
  });

  it('100 000 Ft felett elutasítja', async () => {
    expect(await provider.charge(100001)).toEqual({ approved: false, reason: 'INSUFFICIENT_FUNDS' });
  });

  it('99 999 Ft-nál szolgáltatói hibát szimulál', async () => {
    await expect(provider.charge(99999)).rejects.toThrow('Provider outage');
  });


describe('késleltetés', () => {
    afterEach(() => {
      delete process.env.PAYMENT_DELAY_MS;
      jest.useRealTimers();
    });

    it('PAYMENT_DELAY_MS esetén csak a megadott idő után válaszol', async () => {
      process.env.PAYMENT_DELAY_MS = '5000';
      const slowProvider = new PaymentProvider(); // a változót a létrehozáskor olvassa be
      jest.useFakeTimers();

      let done = false;
      const result = slowProvider.charge(100).then((r) => {
        done = true;
        return r;
      });

      await jest.advanceTimersByTimeAsync(4999);
      expect(done).toBe(false);

      await jest.advanceTimersByTimeAsync(1);
      expect(done).toBe(true);
      await expect(result).resolves.toEqual({ approved: true });
    });
  });
  });