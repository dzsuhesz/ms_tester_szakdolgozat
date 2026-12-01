import { test } from 'node:test';
import assert from 'node:assert/strict';

const USER = process.env.USER_URL ?? 'http://localhost:3001';
const ORDER = process.env.ORDER_URL ?? 'http://localhost:3002';

async function postJson(url, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  return fetch(url, { method: 'POST', headers, body: JSON.stringify(body) });
}

test('E2E: regisztráció → bejelentkezés → rendelés → fizetés', async () => {
  const email = `e2e-${Date.now()}@example.com`;
  const password = 'titok1234';

  // 1. regisztráció (User Service)
  const reg = await postJson(`${USER}/auth/register`, { email, name: 'E2E Elek', password });
  assert.equal(reg.status, 201, 'regisztráció');
  const user = await reg.json();

  // 2. bejelentkezés (User Service)
  const login = await postJson(`${USER}/auth/login`, { email, password });
  assert.equal(login.status, 200, 'bejelentkezés');
  const { accessToken } = await login.json();

  // 3. rendelés (Order Service → User Service + Payment Service)
  const res = await postJson(`${ORDER}/orders`, { item: 'Könyv', amount: 5000 }, accessToken);
  assert.equal(res.status, 201, 'rendelés');
  const order = await res.json();
  assert.equal(order.userId, user.id, 'a rendelés a bejelentkezett felhasználóé');
  assert.equal(order.status, 'PAID', 'a fizetés sikeres');
  assert.ok(order.paymentId, 'van fizetési azonosító');

  // 4. lekérdezés: a rendelés megmaradt, és fizetett
  const get = await fetch(`${ORDER}/orders/${order.id}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  assert.equal(get.status, 200, 'lekérdezés');
  assert.equal((await get.json()).status, 'PAID');
});