import { UsersService } from './users/users.service';

async function main() {
  const service = new UsersService();

  // 1. Regisztráció
  const elek = await service.create({
    email: '  Elek@Gmail.com ',
    name: ' Elek ',
    password: 'titok42',
  });
  console.log('1) Létrehozva:', elek);

  // 2. Mi van ténylegesen eltárolva?
  const stored = service.findByEmail('elek@gmail.com');
  console.log('2) Tárolt hash:', stored?.passwordHash);

  // 3. Lekérdezés id alapján
  console.log('3) findById:', service.findById(elek.id));

  // 4. Ugyanaz az email még egyszer (más kis-nagybetűkkel)
  try {
    await service.create({ email: 'ELEK@gmail.com', name: 'KELEK', password: 'titk42' });
  } catch (error: any) {
    console.log('4) Hiba:', error.constructor.name, '-', error.message);
  }

  // 5. Nem létező id
  try {
    service.findById('nincs-ilyen');
  } catch (error: any) {
    console.log('5) Hiba:', error.constructor.name, '-', error.message);
  }
}

main();