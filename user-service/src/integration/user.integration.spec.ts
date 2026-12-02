import { INestApplication } from "@nestjs/common"
import { Test } from '@nestjs/testing';
import { AppModule } from "../app.module";
import { configureApp } from "../configure-app";
import request from 'supertest';

describe('User Services - integration tests (http)', () => {
    let app:INestApplication; // azért let és nem const, mert minden teszt előtt új értéket kap. A deklarációt a describe szintjére tesszük, hogy a beforeEach, az afterEach és minden it is lássa

    beforeEach(async() => {
        const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();//
        app = moduleRef.createNestApplication();
        configureApp(app);
        await app.init();
    });

    //Az app változó egy Nest-alkalmazás objektumát tárolja, a típusát az INestApplication interface írja le. 
    // Minden teszt előtt lefut a beforeEach: a @nestjs/testing Test osztálya egy tesztmodult hoz létre, ami importálja a valódi AppModule-t, a controllereivel, providereivel és a JwtModule-lal együtt. 
    // A compile() lefuttatja a dependency injectiont, és visszaadja a lefordított modult, ez kerül a moduleRef konstansba. Ebből a createNestApplication() létrehozza a HTTP-alkalmazást, és az app változóba kerül. 
    // A configureApp() beállítja rajta a globális ValidationPipe-ot, végül az init() véglegesíti: bejegyzi az útvonalakat, de portot nem nyit. 
    // Minden teszt után az afterEach leállítja az alkalmazást, és a következő teszt előtt egy teljesen új példány készül, így a tesztek függetlenek egymástól.

    afterEach(async() => {
        await app.close();
    });

    const testuser = { email : 'test@gmail.com', name: 'Monthy', password: 'camelot1996'}

    async function registerAndLogin() {
        const reg = await request(app.getHttpServer()).post('/auth/register').send(testuser).expect(201);
        const login = await request(app.getHttpServer()).post('/auth/login').send({ email: testuser.email, password: testuser.password }).expect(200);
        return { id: reg.body.id as string, token: login.body.accessToken as string };
    }

    it('GET /health – 200', async () => {
        await request(app.getHttpServer()).get('/health').expect(200);
    });

    it('POST /auth/register – 201, a válaszban nincs jelszó-hash', async () => {
        const res = await request(app.getHttpServer()).post('/auth/register').send(testuser).expect(201);
        expect(res.body).toMatchObject({ email: testuser.email, fullName: testuser.name });
        expect(res.body.passwordHash).toBeUndefined();
    });

    it('POST /auth/register – foglalt e-mail: 409', async () => {
        await request(app.getHttpServer()).post('/auth/register').send(testuser).expect(201);
        await request(app.getHttpServer()).post('/auth/register').send(testuser).expect(409);
    });

    it('POST /auth/register – érvénytelen törzs: 400 (ValidationPipe)', async () => {
        await request(app.getHttpServer()).post('/auth/register').send({ email: 'nem-email', name: 'Monthy', password: 'camelot1996' }).expect(400);
    });

    it('POST /auth/register – ismeretlen mező: 400 (mass assignment ellen)', async () => {
        await request(app.getHttpServer()).post('/auth/register').send({ ...testuser, isAdmin: true }).expect(400);
    });

    it('POST /auth/login – rossz jelszó: 401', async () => {
        await request(app.getHttpServer()).post('/auth/register').send(testuser).expect(201);
        await request(app.getHttpServer()).post('/auth/login').send({ email: testuser.email, password: 'rossz-jelszo' }).expect(401);
    });

    it('GET /users/:id – token nélkül: 401 (a guard rajta van a végponton)', async () => {
        const { id } = await registerAndLogin();
        await request(app.getHttpServer()).get(`/users/${id}`).expect(401);
    });

    it('GET /users/:id – érvényes tokennel: 200, nem létező id-vel: 404', async () => {
        const { id, token } = await registerAndLogin();
        await request(app.getHttpServer()).get(`/users/${id}`).set('Authorization', `Bearer ${token}`).expect(200);
        await request(app.getHttpServer()).get('/users/nincs-ilyen').set('Authorization', `Bearer ${token}`).expect(404);
    });

    //auth service 401, nem található email eset

    it('POST /auth/login – nem létező e-mail: ugyanaz a 401, mint rossz jelszónál (user enumeration ellen)', async () => {
    await request(app.getHttpServer()).post('/auth/register').send(testuser).expect(201);

    const wrongPassword = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: testuser.email, password: 'rossz-jelszo' })
        .expect(401);

    const unknownEmail = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'nincs-ilyen@example.com', password: 'titok1234' })
        .expect(401);

    expect(unknownEmail.body.message).toEqual(wrongPassword.body.message);
    });

    //hamis token eset a a jwt auth guardban

    it('GET /users/:id – hamis tokennel: 401', async () => {
        const { id } = await registerAndLogin();
        await request(app.getHttpServer())
        .get(`/users/${id}`)
        .set('Authorization', 'Bearer ez.nem.valodi-token')
        .expect(401);
  });
});