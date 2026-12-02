|-------------------------------------------------------------------------------|
Node version: v24.11.1
Time: 29/11/2026 12:30

Kiinduló állapot: csak unit tesztek, CI nélkül
A futásidő a Jest teljes futását méri, a TypeScript-fordítással együtt

user-service
----------------------|---------|----------|---------|---------|-------------------
File                  | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------------------|---------|----------|---------|---------|-------------------
All files             |    67.9 |      100 |      60 |      70 |
----------------------|---------|----------|---------|---------|-------------------
Test Suites: 3 passed, 3 total
Tests:       16 passed, 16 total
Time:        11.353 s
-------------------------|---------|----------|---------|---------|-------------------

order-service
-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------------------|---------|----------|---------|---------|-------------------
All files              |   77.52 |      100 |   68.75 |   77.21 |
-----------------------|---------|----------|---------|---------|-------------------
Test Suites: 4 passed, 4 total
Tests:       27 passed, 27 total
Time:        9.654 s
-------------------------|---------|----------|---------|---------|-------------------

payment-service
-----------------------|---------|----------|---------|---------|-------------------
File                     | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------------|---------|----------|---------|---------|-------------------
All files                |   75.36 |    84.61 |   63.63 |   76.66 |
-------------------------|---------|----------|---------|---------|-------------------
Test Suites: 3 passed, 3 total
Tests:       15 passed, 15 total
Time:        10.583 s
-------------------------|---------|----------|---------|---------|-------------------


Raw response:


PASS  src/users/users.service.spec.ts (5.426 s)
PASS  src/auth/jwt-auth.guard.spec.ts (5.534 s)
PASS  src/auth/auth.service.spec.ts (5.542 s)
----------------------|---------|----------|---------|---------|-------------------
File                  | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------------------|---------|----------|---------|---------|-------------------
All files             |    67.9 |      100 |      60 |      70 |
 src                  |       0 |      100 |       0 |       0 |
  configure-app.ts    |       0 |      100 |       0 |       0 | 1-4
 src/auth             |   69.56 |      100 |   57.14 |   71.79 |
  auth.controller.ts  |       0 |      100 |       0 |       0 | 1-20
  auth.service.ts     |     100 |      100 |     100 |     100 |
  jwt-auth.guard.ts   |     100 |      100 |     100 |     100 |
 src/users            |   71.87 |      100 |   71.42 |      75 |
  users.controller.ts |       0 |      100 |       0 |       0 | 1-12
  users.service.ts    |     100 |      100 |     100 |     100 |
----------------------|---------|----------|---------|---------|-------------------

Test Suites: 3 passed, 3 total
Tests:       16 passed, 16 total
Snapshots:   0 total
Time:        11.353 s

Order-service baseline unit test coverage

PASS  src/payments/payments.client.spec.ts
PASS  src/users/users.client.spec.ts
PASS  src/orders/orders.service.spec.ts
PASS  src/auth/jwt-auth.guard.spec.ts
-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------------------|---------|----------|---------|---------|-------------------
All files              |   77.52 |      100 |   68.75 |   77.21 |
 src                   |       0 |      100 |       0 |       0 |
  configure-app.ts     |       0 |      100 |       0 |       0 | 1-4
 src/auth              |     100 |      100 |     100 |     100 |
  jwt-auth.guard.ts    |     100 |      100 |     100 |     100 |
 src/orders            |   63.82 |      100 |   55.55 |   65.11 |
  orders.controller.ts |       0 |      100 |       0 |       0 | 1-27
  orders.service.ts    |     100 |      100 |     100 |     100 |
 src/payments          |     100 |      100 |     100 |     100 |
  payments.client.ts   |     100 |      100 |     100 |     100 |
 src/users             |     100 |      100 |     100 |     100 |
  users.client.ts      |     100 |      100 |     100 |     100 |
-----------------------|---------|----------|---------|---------|-------------------

Test Suites: 4 passed, 4 total
Tests:       27 passed, 27 total
Snapshots:   0 total
Time:        9.654 s

Payment-service baseline unit test coverage

 PASS  src/payments/payments.service.spec.ts (5.125 s)
 PASS  src/auth/jwt-auth.guard.spec.ts (5.261 s)
 PASS  src/payments/payment-provider.spec.ts (5.352 s)
-------------------------|---------|----------|---------|---------|-------------------
File                     | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------------|---------|----------|---------|---------|-------------------
All files                |   75.36 |    84.61 |   63.63 |   76.66 |
 src                     |       0 |      100 |       0 |       0 |
  configure-app.ts       |       0 |      100 |       0 |       0 | 1-4
 src/auth                |     100 |      100 |     100 |     100 |
  jwt-auth.guard.ts      |     100 |      100 |     100 |     100 |
 src/payments            |   72.54 |       80 |    62.5 |      75 |
  payment-provider.ts    |   85.71 |       80 |   66.66 |    90.9 | 14
  payments.controller.ts |       0 |        0 |       0 |       0 | 1-20
  payments.service.ts    |     100 |      100 |     100 |     100 |
-------------------------|---------|----------|---------|---------|-------------------

Test Suites: 3 passed, 3 total
Tests:       15 passed, 15 total
Snapshots:   0 total
Time:        10.583 s

|---------------------------------------------------------------------------------------------------------------------------------|

### Változások a baseline után

Payment provider: késleltetési teszt (2026-11-29 13:12)
Tests: 15 → 16 | Stmts 75.36 → 78.26 | Branch 84.61 → 92.3 | Funcs 63.63 → 72.72 | Lines 76.66 → 78.33
payment-provider.ts: 85.71 % → 100 % (a PAYMENT_DELAY_MS ág fake timerekkel lefedve)

## User Service: integrációs tesztek (Supertest)

 PASS  src/integration/user.integration.spec.ts
  User Services - integration tests (http)
    √ GET /health – 200 (353 ms)
    √ POST /auth/register – 201, a válaszban nincs jelszó-hash (117 ms)
    √ POST /auth/register – foglalt e-mail: 409 (81 ms)
    √ POST /auth/register – érvénytelen törzs: 400 (ValidationPipe) (9 ms)
    √ POST /auth/register – ismeretlen mező: 400 (mass assignment ellen) (7 ms)
    √ POST /auth/login – rossz jelszó: 401 (137 ms)
    √ GET /users/:id – token nélkül: 401 (a guard rajta van a végponton) (141 ms)
    √ GET /users/:id – érvényes tokennel: 200, nem létező id-vel: 404 (141 ms)
    √ POST /auth/login – nem létező e-mail: ugyanaz a 401, mint rossz jelszónál (user enumeration ellen) (141 ms)
    √ GET /users/:id – hamis tokennel: 401 (140 ms)

----------------------|---------|----------|---------|---------|-------------------
File                  | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
----------------------|---------|----------|---------|---------|-------------------
All files             |     100 |      100 |     100 |     100 |
 src                  |     100 |      100 |     100 |     100 |
  configure-app.ts    |     100 |      100 |     100 |     100 |
 src/auth             |     100 |      100 |     100 |     100 |
  auth.controller.ts  |     100 |      100 |     100 |     100 |
  auth.service.ts     |     100 |      100 |     100 |     100 |
  jwt-auth.guard.ts   |     100 |      100 |     100 |     100 |
 src/users            |     100 |      100 |     100 |     100 |
  users.controller.ts |     100 |      100 |     100 |     100 |
  users.service.ts    |     100 |      100 |     100 |     100 |
----------------------|---------|----------|---------|---------|-------------------
Test Suites: 1 passed, 1 total
Tests:       10 passed, 10 total
Snapshots:   0 total
Time:        7.665 s, estimated 8 s
Ran all test suites matching /integration/i.

## Order Service: integrációs tesztek (Supertest)

 PASS  src/integration/order.integration.spec.ts
  Order Service – integrációs tesztek (HTTP)
    √ GET /health – 200 (350 ms)
    √ POST /orders – token nélkül: 401, a User Service-t meg sem hívja (25 ms)
    √ POST /orders – érvénytelen összeg: 400, fizetés nem indul (11 ms)
    √ POST /orders – userId a törzsben: 400 (más nevében nem lehet rendelni) (7 ms)
    √ POST /orders – jóváhagyott fizetés: 201, PAID, a rendelés id-je az idempotencia-kulcs (9 ms)
    √ POST /orders – elutasított fizetés: 201, PAYMENT_FAILED (7 ms)
    √ POST /orders – Payment Service nem elérhető: 201, a rendelés CREATED állapotban megmarad (11 ms)
    √ POST /orders – nem létező felhasználó: 404, fizetés nem indul (8 ms)
    √ POST /orders – User Service nem elérhető: 503 (8 ms)
    √ GET /orders/:id – más rendelése: 404 (IDOR ellen), a sajátja: 200 (13 ms)
    √ POST /orders/:id/pay – kiesés után újrafizetés: 200, PAID, ugyanazzal a kulccsal (10 ms)
    √ POST /orders/:id/pay – már kifizetett rendelés: 200, nincs új fizetési hívás (10 ms)
    √ POST /orders – hamis tokennel: 401 (8 ms)

-----------------------|---------|----------|---------|---------|-------------------
File                   | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-----------------------|---------|----------|---------|---------|-------------------
All files              |   82.02 |    58.82 |      75 |   79.74 |
 src                   |     100 |      100 |     100 |     100 |
  configure-app.ts     |     100 |      100 |     100 |     100 |
 src/auth              |     100 |      100 |     100 |     100 |
  jwt-auth.guard.ts    |     100 |      100 |     100 |     100 |
 src/orders            |     100 |      100 |     100 |     100 |
  orders.controller.ts |     100 |      100 |     100 |     100 |
  orders.service.ts    |     100 |      100 |     100 |     100 |
 src/payments          |   36.36 |        0 |       0 |   22.22 |
  payments.client.ts   |   36.36 |        0 |       0 |   22.22 | 13-35
 src/users             |   30.76 |        0 |       0 |   18.18 |
  users.client.ts      |   30.76 |        0 |       0 |   18.18 | 12-31
-----------------------|---------|----------|---------|---------|-------------------
Test Suites: 1 passed, 1 total
Tests:       13 passed, 13 total
Snapshots:   0 total
Time:        6.293 s
Ran all test suites matching /integration/i.

## Payment Service: integrációs tesztek (Supertest)

 PASS  src/integration/payment.integration.spec.ts
  Payment Service – integrációs tesztek (HTTP)
    √ GET /health – 200 (344 ms)
    √ POST /payments – token nélkül: 401, a bankot meg sem hívja (24 ms)
    √ POST /payments – hamis tokennel: 401 (7 ms)
    √ POST /payments – Idempotency-Key nélkül: 400, a bankot meg sem hívja (10 ms)
    √ POST /payments – érvénytelen összeg: 400 (8 ms)
    √ POST /payments – ismeretlen mező (status): 400 (mass assignment ellen) (9 ms)
    √ POST /payments – jóváhagyott fizetés: 201, a userId a tokenből jön (8 ms)
    √ POST /payments – 100 000 Ft felett: 201, DECLINED (üzleti elutasítás, nem hiba) (8 ms)
    √ idempotencia – ugyanaz a kulcs kétszer: ugyanaz a fizetés, egyetlen terhelés (13 ms)
    √ idempotencia – ugyanaz a kulcs más összeggel: 422 (9 ms)
    √ idempotencia – a kulcs felhasználónként értendő: Béla ugyanazzal a kulccsal saját fizetést kap (9 ms)
    √ idempotencia – három egyidejű kérés ugyanazzal a kulccsal: egyetlen terhelés (61 ms)
    √ bankhiba: 502, utána ugyanazzal a kulccsal újrapróbálható, és ekkor újra terhel (10 ms)
    √ valódi bankkiesés (99 999 Ft): 502 (6 ms)

-------------------------|---------|----------|---------|---------|-------------------
File                     | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------------|---------|----------|---------|---------|-------------------
All files                |    97.1 |     92.3 |    90.9 |   98.33 |
 src                     |     100 |      100 |     100 |     100 |
  configure-app.ts       |     100 |      100 |     100 |     100 |
 src/auth                |     100 |      100 |     100 |     100 |
  jwt-auth.guard.ts      |     100 |      100 |     100 |     100 |
 src/payments            |   96.07 |       90 |    87.5 |   97.72 |
  payment-provider.ts    |   85.71 |       80 |   66.66 |    90.9 | 14
  payments.controller.ts |     100 |      100 |     100 |     100 |
  payments.service.ts    |     100 |      100 |     100 |     100 |
-------------------------|---------|----------|---------|---------|-------------------
Test Suites: 1 passed, 1 total
Tests:       14 passed, 14 total
Snapshots:   0 total
Time:        7.081 s, estimated 15 s
Ran all test suites matching /integration/i.

### 5. Contract tesztek (Pact) – 2026-11-30
- Consumer: order-service, 5 interakció (User: 2, Payment: 3), a contractok a pacts/ mappában
- Provider-ellenőrzés: user-service , payment-service 
- A lefedettség érdemben nem változik; az új tesztek a szolgáltatások közötti
  interfészt ellenőrzik, amit a lefedettség nem mér.

## Order Service : Contract (Pact) tesztek
 
 PASS  src/contract/payments.client.pact.spec.ts (5.742 s)

Test Suites: 2 passed, 2 total
Tests:       5 passed, 5 total
Snapshots:   0 total
Time:        6.836 s
Ran all test suites matching /pact/i.

## User Service : Contract (Pact) tesztek

Verifying a pact between order-service and user-service

  egy létező felhasználó lekérdezése (1ms loading, 39ms verification)
     Given létezik a user-elek azonosítójú felhasználó
    returns a response which
      has status code 200 (OK)
      includes headers
        "Content-Type" with value "application/json; charset=utf-8" (OK)
      has a matching body (OK)

  egy nem létező felhasználó lekérdezése (1ms loading, 5ms verification)
     Given nem létezik a nincs-ilyen azonosítójú felhasználó
    returns a response which
      has status code 404 (OK)
      has a matching body (OK)
 PASS  src/contract/user.provider.pact.spec.ts (7.819 s)
  User Service – contract ellenőrzés (provider oldal)
    √ teljesíti az order-service szerződését (352 ms)

Test Suites: 1 passed, 1 total
Tests:       1 passed, 1 total
Snapshots:   0 total
Time:        8.393 s
Ran all test suites matching /pact/i.

## Payment Service : Contract (Pact) tesztek

Verifying a pact between order-service and payment-service

  egy 100 000 Ft alatti fizetés (2ms loading, 75ms verification)
    returns a response which
      has status code 201 (OK)
      includes headers
        "Content-Type" with value "application/json; charset=utf-8" (OK)
      has a matching body (OK)

  egy 100 000 Ft feletti fizetés (2ms loading, 6ms verification)
    returns a response which
      has status code 201 (OK)
      includes headers
        "Content-Type" with value "application/json; charset=utf-8" (OK)
      has a matching body (OK)

  egy fizetés, amikor a bank nem elérhető (2ms loading, 5ms verification)
    returns a response which
      has status code 502 (OK)
      has a matching body (OK)
 PASS  src/contract/payment.provider.pact.spec.ts (6.107 s)
  Payment Service – contract ellenőrzés (provider oldal)
    √ teljesíti az order-service szerződését (244 ms)

Test Suites: 1 passed, 1 total
Tests:       1 passed, 1 total
Snapshots:   0 total
Time:        6.585 s
Ran all test suites matching /pact/i.

----------------------------------------------------------

E2E teszt + OWASP ZAP baseline a CI-ban; ZAP: 0 magas, 0 közepes, 3 alacsony, 1 tájékoztató szolgáltatásonként