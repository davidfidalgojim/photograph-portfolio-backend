require('dotenv/config');
const { NestFactory } = require('@nestjs/core');
const { AppModule } = require('../dist/src/app.module');
const { BootstrapService } = require('../dist/src/bootstrap/bootstrap.service');
const { UserService } = require('../dist/src/user/user.service');

async function run() {
  if (!['localhost', '127.0.0.1'].includes(process.env.DB_HOST))
    throw new Error('Selecciona una base local.');
  const email = process.env.DEFAULT_ADMIN_EMAIL?.trim().toLowerCase();
  const username = process.env.DEFAULT_ADMIN_USERNAME?.trim();
  const password = process.env.DEFAULT_ADMIN_PASSWORD;
  if (
    !email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 160 ||
    !username ||
    username.length > 80 ||
    !password ||
    password.length < 6 ||
    Buffer.byteLength(password) > 72
  ) {
    throw new Error(
      'Configura DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_USERNAME y DEFAULT_ADMIN_PASSWORD en .env.',
    );
  }
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  try {
    const users = app.get(UserService);
    const existing = await users.findByEmail(email);
    if (existing?.username === username && existing.roles.some((role) => role.name === 'admin')) {
      console.log('La cuenta de administraci�n ya existe.');
      return;
    }
    if (existing || (await users.findByUsername(username)))
      throw new Error('El correo o usuario ya pertenece a otra cuenta.');
    process.env.DEFAULT_ADMIN_EMAIL = email;
    process.env.DEFAULT_ADMIN_USERNAME = username;
    await app.get(BootstrapService).createDefaultAdmin();
    console.log('Cuenta creada. Puedes entrar en /login.');
  } finally {
    await app.close();
  }
}
run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
