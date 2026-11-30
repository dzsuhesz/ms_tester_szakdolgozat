import path from 'path';
import { AddressInfo } from 'net';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Verifier } from '@pact-foundation/pact';
import { AppModule } from '../app.module';
import { configureApp } from '../configure-app';
import { UsersService } from '../users/users.service';

describe('User Service – contract ellenőrzés (provider oldal)', () => {
  let app: INestApplication;
  let usersService: UsersService;
  let baseUrl: string;
  let token: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.listen(0, '127.0.0.1');

    const { port } = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${port}`;
    usersService = moduleRef.get(UsersService);
    token = moduleRef.get(JwtService).sign({ sub: 'pact-verifier', email: 'pact@example.com' });
  });

  afterAll(async () => {
    jest.restoreAllMocks();
    await app.close();
  });

  it('teljesíti az order-service szerződését', async () => {
    const verifier = new Verifier({
      provider: 'user-service',
      providerBaseUrl: baseUrl,
      pactUrls: [path.resolve(process.cwd(), '..', 'pacts', 'order-service-user-service.json')],
      logLevel: 'warn',

      // a szerződésben példa-token van; ellenőrzéskor valódi, érvényes tokenre cseréljük
      requestFilter: (req: any, _res: any, next: () => void) => {
        req.headers['authorization'] = `Bearer ${token}`;
        next();
      },

      stateHandlers: {
        'létezik a user-elek azonosítójú felhasználó': async () => {
          jest.spyOn(usersService, 'findById').mockReturnValue({
            id: 'user-elek',
            email: 'elek@example.com',
            name: 'Elek',
            passwordHash: 'nem-szamit',
            createdAt: new Date('2026-11-29T10:00:00.000Z'),
          } as any);
        },
        'nem létezik a nincs-ilyen azonosítójú felhasználó': async () => {
          jest.restoreAllMocks();
        },
      },
    });

    await verifier.verifyProvider();
  }, 30000);
});