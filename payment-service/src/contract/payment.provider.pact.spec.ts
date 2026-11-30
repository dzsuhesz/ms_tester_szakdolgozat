import path from 'path';
import { AddressInfo } from 'net';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Verifier } from '@pact-foundation/pact';
import { AppModule } from '../app.module';
import { configureApp } from '../configure-app';

describe('Payment Service – contract ellenőrzés (provider oldal)', () => {
  let app: INestApplication;
  let baseUrl: string;
  let token: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.listen(0, '127.0.0.1');

    const { port } = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
    token = moduleRef.get(JwtService).sign({ sub: 'pact-verifier', email: 'pact@example.com' });
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await app.close();
  });
  

  it('teljesíti az order-service szerződését', async () => {
    const verifier = new Verifier({
      provider: 'payment-service',
      providerBaseUrl: baseUrl,
      pactUrls: [path.resolve(process.cwd(), '..', 'pacts', 'order-service-payment-service.json')],
      logLevel: 'warn',
      requestFilter: (req: any, _res: any, next: () => void) => {
        req.headers['authorization'] = `Bearer ${token}`;
        next();
      },
    });

    await verifier.verifyProvider();
  }, 30000);
});