import 'dotenv/config';
import mysql from 'mysql2/promise';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';

const db = await mysql.createConnection({
  host: '127.0.0.1',
  port: 3306,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});
const username = 'qa-collage-' + randomBytes(8).toString('hex');
const password = randomBytes(24).toString('hex');
const env = {
  ...process.env,
  DB_PORT: '3306',
  DEFAULT_ADMIN_EMAIL: username + '@localhost.test',
  DEFAULT_ADMIN_USERNAME: username,
  DEFAULT_ADMIN_PASSWORD: password,
};
const [[before]] = await db.execute('SELECT editorial FROM contact_settings WHERE id=1');
try {
  assert.equal((await fetch('http://localhost:3002/api')).status, 200);
  assert.equal(
    spawnSync(process.execPath, ['scripts/provision-admin.cjs'], { env, stdio: 'inherit' }).status,
    0,
  );
  assert.equal(
    spawnSync(process.execPath, ['tests/staff.mjs'], {
      cwd: '../photograph-portfolio-frontend',
      env: { ...env, QA_USERNAME: username, QA_PASSWORD: password },
      stdio: 'inherit',
    }).status,
    0,
  );
  const config = await (await fetch('http://localhost:3002/api/contact-settings/public')).json();
  assert.equal(config.editorial.featuredSlots.length, 6);
  assert(config.editorial.featuredSlots.some((id) => id > 0));
  const [[saved]] = await db.execute('SELECT editorial FROM contact_settings WHERE id=1');
  const persisted =
    typeof saved.editorial === 'string' ? JSON.parse(saved.editorial) : saved.editorial;
  assert.deepEqual(persisted.featuredSlots, config.editorial.featuredSlots);
  console.log('Collage guardado desde Chrome y confirmado directamente en la MariaDB original.');
  const [[counts]] = await db.query(
    'SELECT (SELECT COUNT(*) FROM events) AS reportajes,(SELECT COUNT(*) FROM event_images) AS fotos',
  );
  console.log(counts);
} finally {
  await db.execute('UPDATE contact_settings SET editorial=? WHERE id=1', [
    before?.editorial == null
      ? null
      : typeof before.editorial === 'string'
        ? before.editorial
        : JSON.stringify(before.editorial),
  ]);
  await db.execute('DELETE FROM users WHERE username=?', [username]);
  await db.end();
}
