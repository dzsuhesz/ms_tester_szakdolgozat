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

