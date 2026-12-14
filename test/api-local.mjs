import 'dotenv/config';
import mysql from 'mysql2/promise';
import assert from 'node:assert/strict';
import { randomUUID, randomBytes } from 'node:crypto';
import { readFile, readdir, unlink } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

if (process.env.DB_PORT !== '3316' || !['localhost', '127.0.0.1'].includes(process.env.DB_HOST))
  throw new Error('Selecciona la base aislada en localhost:3316.');
const db = await mysql.createConnection({
  host: 'localhost',
  port: 3316,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
const id = randomUUID(),
  username = 'qa-' + id,
  password = randomBytes(32).toString('hex');
const cleanup = [];
let token = '';
async function api(path, method = 'GET', body, status = 200, authenticated = true) {
  const multipart = body instanceof FormData;
  const response = await fetch('http://localhost:3002/api' + path, {
    method,
    headers: {
      ...(authenticated && token ? { Authorization: 'Bearer ' + token } : {}),
      ...(!multipart && body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: multipart ? body : JSON.stringify(body),
  });
  const text = await response.text();
  assert.equal(
    response.status,
    status,
    method + ' ' + path + ' ' + (response.ok ? '' : text.slice(0, 170)),
  );
  return text ? JSON.parse(text) : null;
}
const file = new Blob(
  [await readFile('public/assets/hero/b7e51edb-d739-4d53-83c0-16e893c812d5.png')],
  { type: 'image/png' },
);
async function upload(collection, record) {
  const data = new FormData();
  data.append('file', file, 'prueba.png');
  const photo = await api('/uploads/' + collection + '/' + record, 'POST', data, 201);
  assert.match(
    photo.public_id,
    new RegExp('^portfolio/' + collection + '/' + record + '/local-[a-f0-9-]+[.]png$'),
  );
  cleanup.push(() => unlink(join('public', 'assets', photo.public_id)));
  return photo;
}
try {
  const seedEnv = {
    ...process.env,
    DEFAULT_ADMIN_EMAIL: username + '@localhost.test',
    DEFAULT_ADMIN_USERNAME: username,
    DEFAULT_ADMIN_PASSWORD: password,
  };
  cleanup.push(() => db.execute('DELETE FROM users WHERE username=?', [username]));
  for (let attempt = 0; attempt < 2; attempt++) {
    const seed = spawnSync(process.execPath, ['scripts/provision-admin.cjs'], {
      env: seedEnv,
      stdio: 'inherit',
    });
    assert.equal(seed.status, 0);
  }
  console.log('Seeder e idempotencia verificados.');
  await api('/events', 'GET', undefined, 401, false);
  const auth = await api('/auth/login', 'POST', { username, password }, 201);
  token = auth.accessToken;
  assert.equal((await api('/auth/me')).username, username);
  assert(!('password' in (await api('/users/' + auth.user.id))));
  await api('/auth/refresh', 'POST', { refreshToken: auth.refreshToken }, 201);
  console.log('Autenticación, sesión y permisos correctos.');
  const cat = await api(
    '/categories',
    'POST',
    { name_esp: username, name_eng: username, isOnLanding: false },
    201,
  );
  cleanup.push(() => api('/categories/' + cat.id, 'DELETE'));
  await api('/categories/' + cat.id, 'PATCH', { display_order: 8 });
  const cover = await upload('categories', cat.id);
  assert.equal(
    (await api('/categories/' + cat.id + '/cover', 'PATCH', { publicId: cover.public_id }))
      .coverImageUrl,
    cover.secure_url,
  );
  const event = await api(
    '/events',
    'POST',
    {
      title_esp: username,
      title_eng: username,
      description_esp: 'Prueba de integración',
      description_eng: 'Integration test',
      event_date: '2026-12-09',
      location: 'Prueba local',
      category_ids: [cat.id],
      is_published: false,
    },
    201,
  );
  cleanup.push(() => api('/events/' + event.id, 'DELETE', undefined, 204));
  await api('/events/' + event.id, 'GET', undefined, 404, false);
  assert((await api('/events/' + event.id + '/images/signature', 'POST', {}, 201)).local);
  const uploaded = await upload('events', event.id);
  const photo = await api('/events/' + event.id + '/images', 'POST', uploaded, 201);
  await api('/events/' + event.id + '/front-page/' + photo.id, 'PATCH', {});
  await api('/events/' + event.id + '/images/' + photo.id, 'PATCH', {
    alt_esp: 'Prueba de galería',
    sort_order: 2,
    featured_order: 0,
  });
  await api('/events/' + event.id, 'PATCH', { is_published: true, is_selected: true });
  assert.equal((await api('/events/' + event.id)).front_page.id, photo.id);
  assert((await api('/portfolio/featured')).some((p) => p.id === photo.id));
  assert.equal(
    (await api('/portfolio/photos?category=' + cat.id + '&page=1')).items[0].id,
    photo.id,
  );
  assert.equal((await api('/events/reports?q=' + username)).total, 1);
  await api('/events/' + event.id, 'PATCH', { is_published: false });
  assert(!(await api('/portfolio/featured')).some((p) => p.id === photo.id));
  await api('/events/' + event.id + '/images/' + photo.id, 'DELETE');
  console.log(
    'Categoría, portada, reportaje, subida, borrador, publicación, destacado, filtro y retirada correctos.',
  );
  const form = new FormData();
  form.append('image', file, 'prueba.png');
  form.append('enabled', 'false');
  const hero = await api('/hero-photos', 'POST', form, 201);
  cleanup.push(() => api('/hero-photos/' + hero.id, 'DELETE'));
  assert(!(await api('/hero-photos/public')).some((p) => p.id === hero.id));
  console.log('Subida multipart del hero y visibilidad correctas.');
  await api('/contact', 'POST', { name: 'X' }, 400, false);
  if (process.env.TEST_LOCAL_MAIL === 'true') {
    await api('/contact', 'POST', {
      name: 'Prueba local',
      email: username + '@localhost.test',
      subject: username,
      message: 'Comprobación de entrega local.',
    });
    const dir = join('.local', 'contact');
    const files = await readdir(dir);
    let found = false;
    for (const f of files) {
      const path = join(dir, f);
      if ((await readFile(path, 'utf8')).includes(username)) {
        found = true;
        cleanup.push(() => unlink(path));
      }
    }
    assert(found, 'Correo de prueba en buzón local');
    console.log('Validación de contacto y mensaje MIME recibido en disco.');
  }
  const [settings] = await db.execute('SELECT editorial FROM contact_settings WHERE id=1');
  cleanup.push(() =>
    db.execute('UPDATE contact_settings SET editorial=? WHERE id=1', [
      settings[0]?.editorial ?? null,
    ]),
  );
  const report = (await api('/events/gallery'))[0];
  const featuredSlots = [0, report.id, 0, 0, 0, 0];
  const saved = await api('/contact-settings/editorial', 'PATCH', { featuredSlots });
  assert.deepEqual(saved.editorial.featuredSlots, featuredSlots);
  assert.deepEqual((await api('/contact-settings/public')).editorial.featuredSlots, featuredSlots);
  console.log('Configuración y lectura de la posición exacta del collage correctas.');
  if (process.env.TEST_BROWSER === 'true') {
    const result = spawnSync(process.execPath, ['tests/staff.mjs'], {
      cwd: '../photograph-portfolio-frontend',
      env: { ...process.env, QA_USERNAME: username, QA_PASSWORD: password },
      stdio: 'inherit',
    });
    assert.equal(result.status, 0);
  }
  await api('/auth/logout', 'POST', { refreshToken: auth.refreshToken }, 201);
  await api('/auth/refresh', 'POST', { refreshToken: auth.refreshToken }, 401);
  console.log('Cierre y revocación del refresh token correctos.');
} finally {
  const failures = [];
  for (const action of cleanup.reverse())
    try {
      await action();
    } catch (e) {
      failures.push(e.message);
    }
  await db.end();
  assert.deepEqual(failures, [], 'Limpieza de registros y archivos de prueba');
}
