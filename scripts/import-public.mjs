import 'dotenv/config';
import mysql from 'mysql2/promise';

const source = new URL(process.argv[2]);
if (source.protocol !== 'https:') throw new Error('La fuente debe usar HTTPS.');
const port = Number(process.env.DB_PORT);
const allowOriginal = process.argv.includes('--original-empty');
if (
  !['localhost', '127.0.0.1'].includes(process.env.DB_HOST) ||
  (port !== 3316 && !(port === 3306 && allowOriginal))
) {
  throw new Error('Usa la base aislada o especifica --original-empty para la base original vac�a.');
}
async function read(path) {
  const response = await fetch(new URL(source.pathname.replace(/\/$/, '') + path, source.origin), {
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(path + ' HTTP ' + response.status);
  return response.json();
}
const db = await mysql.createConnection({
  host: process.env.DB_HOST,
  port,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  timezone: 'Z',
});
async function insert(table, record) {
  await db.query('INSERT INTO ?? SET ?', [table, record]);
}
function fields(item, keys) {
  return Object.fromEntries(keys.split(' ').map((key) => [key, item[key]]));
}
async function importCatalogue() {
  await db.beginTransaction();
  for (const table of ['events', 'categories', 'equipment', 'social_links', 'hero_photos']) {
    const [existing] = await db.query('SELECT 1 FROM ?? LIMIT 1', [table]);
    if (existing.length) {
      console.log('La base ya contiene contenido. Se conserva íntegramente.');
      await db.rollback();
      return;
    }
  }
  const [cards, categories, hero, links, settings] = await Promise.all(
    [
      '/events/gallery',
      '/categories',
      '/hero-photos/public',
      '/social-links/public',
      '/contact-settings/public',
    ].map(read),
  );
  const events = [];
  for (const card of cards) events.push(await read('/events/' + Number(card.id)));
  const [legacyIcon] = await db.query("SHOW COLUMNS FROM categories LIKE 'lucide_icon'");
  for (const [index, c] of categories.entries()) {
    const cover = events.find(
      (e) => e.categories.some((category) => category.id === c.id) && e.front_page,
    )?.front_page;
    await insert('categories', {
      ...fields(c, 'id name_esp name_eng'),
      ...(legacyIcon.length ? { lucide_icon: c.lucide_icon || 'Camera' } : {}),
      isOnLanding: Boolean(cover),
      coverImageUrl: cover?.secure_url || null,
      display_order: index,
    });
  }
  const equipment = new Map(
    events.flatMap((e) => (e.equipment || []).map((item) => [item.id, item])),
  );
  for (const item of equipment.values()) await insert('equipment', fields(item, 'id name type'));
  let count = 0;
  for (const e of events) {
    await insert('events', {
      ...fields(
        e,
        'id title_esp title_eng description_esp description_eng event_date location is_selected',
      ),
      created_at: new Date(e.created_at),
      updated_at: new Date(e.updated_at),
      published_at: new Date(e.created_at),
    });
    for (const c of e.categories)
      await insert('event_categories', { event_id: e.id, category_id: c.id });
    for (const gear of e.equipment || [])
      await insert('event_equipment', { event_id: e.id, equipment_id: gear.id });
    for (const image of e.images) {
      await insert('event_images', {
        ...fields(
          image,
          'id asset_id public_id secure_url width height format bytes sort_order alt_esp alt_eng',
        ),
        event_id: e.id,
        created_at: new Date(image.created_at),
      });
      count++;
    }
    if (e.front_page)
      await db.query('UPDATE events SET front_page_image_id=? WHERE id=?', [e.front_page.id, e.id]);
  }
  for (const photo of hero)
    await insert('hero_photos', {
      id: photo.id,
      image_url: new URL(photo.imageUrl, source.origin).href,
      alt: photo.alt,
      sort_order: photo.id === 'd1e7b9aa-f461-423d-b1cb-cbd0d806c28e' ? 0 : photo.sortOrder,
      enabled: photo.enabled,
    });
  for (const link of links)
    await insert('social_links', fields(link, 'id name lucide_icon url is_active sort_order'));
  await db.execute(
    "INSERT INTO contact_settings (id,email) VALUES (1,?) ON DUPLICATE KEY UPDATE email=IF(email='',VALUES(email),email)",
    [settings.email || ''],
  );
  await db.commit();
  console.log(
    `Importados ${events.length} reportajes, ${count} fotografías, ${categories.length} categorías y ${hero.length} portadas.`,
  );
}
try {
  await importCatalogue();
} catch (error) {
  await db.rollback();
  throw error;
} finally {
  await db.end();
}
