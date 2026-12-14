import { Repository } from 'typeorm';
import { Category } from '../categories/categories.entity';
import { EquipmentEntity } from '../equipment/equipment.entity';
import { EventEntity } from './events.entity';
import { EventsService } from './events.service';
import { buildSitemap } from './seo-sitemap';

const updated_at = new Date('2026-03-04T14:15:00Z');
const report = {
  id: 8,
  title_esp: 'Fórmula É & Rally',
  slug: null,
  updated_at,
};

describe('Sitemaps SEO', () => {
  it('lists only canonical pages and deduplicates categories', () => {
    const category = { id: 3 } as Category;
    const sitemap = buildSitemap('https://www.javierfidalgophoto.es', [
      { ...report, categories: [category] },
      { ...report, id: 10, slug: 'slug-guardado', categories: [category] },
    ]);

    expect(sitemap.match(/<loc>/g)).toHaveLength(4);
    expect(sitemap).toContain(
      '<loc>https://javierfidalgophoto.es/topic/3</loc>',
    );
    expect(sitemap).toContain('/reportajes/8/formula-e-rally</loc>');
    expect(sitemap).toContain('/reportajes/10/slug-guardado</loc>');
    expect(sitemap).toContain('<lastmod>2026-03-04T14:15:00.000Z</lastmod>');
    expect(sitemap).not.toContain('/sobre-mi');
  });

  it('escapes image URLs, rejects invalid media and deduplicates the cover', () => {
    const cover = { secure_url: 'https://cdn.example/cover.jpg?a=1&b=2' };
    const sitemap = buildSitemap(
      'https://www.javierfidalgophoto.es',
      [
        {
          ...report,
          front_page: cover as EventEntity['front_page'],
          images: [
            cover,
            { secure_url: 'javascript:alert(1)' },
            {
              secure_url: '/assets/report/gallery.jpg',
            },
          ] as EventEntity['images'],
        },
        { ...report, id: 9 },
      ],
      true,
    );

    expect(sitemap.match(/<image:image>/g)).toHaveLength(2);
    expect(sitemap).toContain('cover.jpg?a=1&amp;b=2');
    expect(sitemap).toContain(
      'https://javierfidalgophoto.es/assets/report/gallery.jpg',
    );
    expect(sitemap).not.toContain('javascript:');
    expect(sitemap).not.toContain('/reportajes/9/');
  });

  it('queries published reports for both endpoints and loads only the relevant relations', async () => {
    const find = jest.fn().mockResolvedValue([]);
    const service = new EventsService(
      { find } as unknown as Repository<EventEntity>,
      {} as Repository<Category>,
      {} as Repository<EquipmentEntity>,
    );

    await service.sitemap();
    await service.sitemap(true);

    expect(find).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: { is_published: true },
        relations: { categories: true },
      }),
    );
    expect(find).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        where: { is_published: true },
        relations: { images: true, front_page: true },
      }),
    );
  });

  it('reflects publication and withdrawal on the next sitemap request', async () => {
    let stored = {
      ...report,
      is_published: false,
      published_at: null,
      images: [{ id: 1, secure_url: 'https://cdn.example/cover.jpg' }],
    } as EventEntity;
    const repository = {
      findOne: jest.fn(async () => ({ ...stored })),
      save: jest.fn(async (updated: EventEntity) => {
        stored = { ...updated };
        return stored;
      }),
      find: jest.fn(async ({ where }: { where: { is_published: boolean } }) =>
        stored.is_published === where.is_published ? [stored] : [],
      ),
    };
    const service = new EventsService(
      repository as unknown as Repository<EventEntity>,
      {} as Repository<Category>,
      {} as Repository<EquipmentEntity>,
    );

    expect(await service.sitemap()).not.toContain('/reportajes/8/');
    await service.update(8, { is_published: true });
    expect(stored.published_at).toBeInstanceOf(Date);
    expect(await service.sitemap()).toContain('/reportajes/8/formula-e-rally');
    expect(await service.sitemap(true)).toContain('https://cdn.example/cover.jpg');
    await service.update(8, { is_published: false });
    expect(await service.sitemap()).not.toContain('/reportajes/8/');
    expect(await service.sitemap(true)).not.toContain('/reportajes/8/');
  });
});
