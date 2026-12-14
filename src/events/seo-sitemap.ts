import type { EventEntity } from './events.entity';

type SitemapEvent = Pick<
  EventEntity,
  'id' | 'title_esp' | 'slug' | 'updated_at'
> &
  Partial<Pick<EventEntity, 'categories' | 'images' | 'front_page'>>;

const xmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
};

function xml(value: string) {
  return value.replace(/[&<>"']/g, (character) => xmlEntities[character]);
}

function reportPath(event: SitemapEvent) {
  const slug =
    event.slug ||
    event.title_esp
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') ||
    'reportaje';
  return '/reportajes/' + event.id + '/' + encodeURIComponent(slug);
}

function imageUrls(event: SitemapEvent, base: URL) {
  const urls = new Set<string>();
  for (const photo of [event.front_page, ...(event.images ?? [])]) {
    if (!photo?.secure_url?.trim()) continue;
    try {
      const url = new URL(photo.secure_url, base);
      if (
        !['http:', 'https:'].includes(url.protocol) ||
        url.username ||
        url.password
      )
        continue;
      if (base.protocol === 'https:' && url.protocol !== 'https:') continue;
      url.hash = '';
      urls.add(url.href);
    } catch {
      continue;
    }
    if (urls.size === 1000) break;
  }
  return [...urls];
}

export function buildSitemap(
  origin: string,
  events: SitemapEvent[],
  images = false,
) {
  const base = new URL(origin);
  if (base.hostname === 'www.javierfidalgophoto.es')
    base.hostname = 'javierfidalgophoto.es';
  if (base.hostname === 'javierfidalgophoto.es') base.protocol = 'https:';
  const site = new URL(base.origin);
  const entries: string[] = [];
  const entry = (path: string, metadata = '') => {
    entries.push(
      '<url><loc>' +
        xml(new URL(path, site).href) +
        '</loc>' +
        metadata +
        '</url>',
    );
  };
  if (!images) {
    entry('/');
    const categories = new Set(
      events.flatMap((event) => (event.categories ?? []).map(({ id }) => id)),
    );
    for (const id of [...categories].sort((a, b) => a - b))
      entry('/topic/' + id);
  }
  for (const event of events) {
    if (images) {
      const urls = imageUrls(event, site);
      if (urls.length)
        entry(
          reportPath(event),
          urls
            .map(
              (url) =>
                '<image:image><image:loc>' +
                xml(url) +
                '</image:loc></image:image>',
            )
            .join(''),
        );
    } else {
      const updated = event.updated_at;
      const lastmod =
        updated instanceof Date && Number.isFinite(updated.getTime())
          ? '<lastmod>' + updated.toISOString() + '</lastmod>'
          : '';
      entry(reportPath(event), lastmod);
    }
  }
  const namespace = images
    ? ' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'
    : '';
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"' +
    namespace +
    '>\n' +
    entries.join('\n') +
    '\n</urlset>\n'
  );
}
