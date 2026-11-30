import path from 'path';
import { PactV3, MatchersV3 } from '@pact-foundation/pact';
import { UsersClient } from '../users/users.client';

const { like, regex } = MatchersV3;



const provider = new PactV3({
  consumer: 'order-service',
  provider: 'user-service',
  dir: path.resolve(process.cwd(), '..', 'pacts'),
});



describe('UsersClient – contract teszt (consumer oldal)', () => {
  afterEach(() => {
    delete process.env.USER_SERVICE_URL;
  });

  it('GET /users/:id – létező felhasználó: 200 és a felhasználó adatai', async () => {
    provider
      .given('létezik a user-elek azonosítójú felhasználó')
      .uponReceiving('egy létező felhasználó lekérdezése')
      .withRequest({
        method: 'GET',
        path: '/users/user-elek',
        headers: { Authorization: regex('^Bearer .+$', 'Bearer test-token') },
      })
      .willRespondWith({
        status: 200,
        headers: { 'Content-Type': regex('application/json.*', 'application/json; charset=utf-8') },
        body: {
          id: like('user-elek'),
          email: like('elek@example.com'),
          name: like('Elek'),
          createdAt: like('2026-11-29T10:00:00.000Z'),
        },
      });

    await provider.executeTest(async (mockServer) => {
      process.env.USER_SERVICE_URL = mockServer.url;
      const client = new UsersClient(); // a base url-t a létrehozáskor olvassa

      const user = await client.getUser('user-elek', 'test-token');

      expect(user).toMatchObject({ id: 'user-elek', name: 'Elek' });
    });
  });

  it('GET /users/:id – nem létező felhasználó: 404, a kliens null-t ad', async () => {
    provider
      .given('nem létezik a nincs-ilyen azonosítójú felhasználó')
      .uponReceiving('egy nem létező felhasználó lekérdezése')
      .withRequest({
        method: 'GET',
        path: '/users/nincs-ilyen',
        headers: { Authorization: regex('^Bearer .+$', 'Bearer test-token') },
      })
      .willRespondWith({ status: 404 });

    await provider.executeTest(async (mockServer) => {
      process.env.USER_SERVICE_URL = mockServer.url;
      const client = new UsersClient();

      expect(await client.getUser('nincs-ilyen', 'test-token')).toBeNull();
    });
  });
});