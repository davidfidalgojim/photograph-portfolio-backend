import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { JwtStrategy } from '../auth/strategies/jwt.strategy';
import { UserService } from '../user/user.service';
import { TrafficAudience } from './traffic-audience.service';
import { TrafficController } from './traffic.controller';
import { TrafficFilter } from './traffic-filter.service';
import { acquisition } from './traffic-profile';

describe('Exclusiones y procedencia del tráfico', () => {
  const secret = 'testing-secret';
  const jwt = new JwtService({ secret });
  const admin = jwt.sign({ sub: 'admin' });
  const reader = jwt.sign({ sub: 'reader' });
  const exclusions = new Set<string>();
  const write = jest.fn();
  const query = jest.fn(async (sql: string, values: string[] = []) => {
    if (sql.startsWith('SELECT 1 FROM traffic_excluded_ips')) {
      return exclusions.has(values[0]) ? [1] : [];
    }
    if (sql.startsWith('SELECT address')) {
      return Array.from(exclusions, (address) => ({ address }));
    }
    if (sql.startsWith('INSERT IGNORE')) return exclusions.add(values[0]);
    if (sql.startsWith('DELETE FROM')) return exclusions.delete(values[0]);
    return write(sql, values);
  });
  const visitor = randomUUID();
  const view = {
    visitor,
    session: randomUUID(),
    view: randomUUID(),
    path: '/reportajes/42',
  };
  const interaction = { visitor, kind: 'photo_view', id: 1 };
  let app: NestExpressApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [TrafficController],
      providers: [
        TrafficFilter,
        TrafficAudience,
        JwtStrategy,
        {
          provide: ConfigService,
          useValue: new ConfigService({ JWT_SECRET: secret }),
        },
        {
          provide: UserService,
          useValue: {
            findById: (id: string) => ({
              id,
              isActive: true,
              roles: [{ name: id === 'admin' ? 'admin' : 'reader' }],
            }),
          },
        },
        {
          provide: DataSource,
          useValue: {
            query,
            transaction: (run: (db: { query: typeof query }) => unknown) =>
              run({ query }),
          },
        },
      ],
    }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
    );
    await app.init();
  });

  afterAll(() => app.close());

  beforeEach(() => {
    write.mockClear();
    exclusions.clear();
    app.set('trust proxy', 'loopback');
  });

  const post = (path: string) =>
    request(app.getHttpServer())
      .post('/traffic' + path)
      .set('User-Agent', 'Mozilla/5.0 Chrome/120.0')
      .set('X-Forwarded-For', '8.8.8.8');

  it('ignores authenticated admins and rejects unauthenticated exclusion changes', async () => {
    await post('/page-view')
      .auth(admin, { type: 'bearer' })
      .send(view)
      .expect(204);
    await post('')
      .auth(admin, { type: 'bearer' })
      .send(interaction)
      .expect(204);
    await post('/exclusions').send({}).expect(401);
    await post('/exclusions')
      .auth(reader, { type: 'bearer' })
      .send({})
      .expect(403);
    expect(write).not.toHaveBeenCalled();
  });

  it('excludes the current IP on both endpoints and accepts ordinary traffic after removal', async () => {
    await post('/exclusions')
      .auth(admin, { type: 'bearer' })
      .send({})
      .expect(201, { currentIp: '8.8.8.8', addresses: ['8.8.8.8'] });
    await post('/page-view').send(view).expect(204);
    await post('').send(interaction).expect(204);
    expect(write).not.toHaveBeenCalled();

    await request(app.getHttpServer())
      .delete('/traffic/exclusions')
      .auth(admin, { type: 'bearer' })
      .send({ address: '::ffff:808:808' })
      .expect(200);
    await post('/page-view')
      .send({
        ...view,
        source: 'newsletter',
        medium: 'email',
        referrer: 'mail.google.com',
      })
      .expect(204);
    expect(write.mock.calls[0][1].slice(3, 8)).toEqual([
      'email',
      'newsletter',
      'email',
      '',
      'US',
    ]);
    expect(write.mock.calls[0][1].at(-1)).toBe('mail.google.com');
    await post('').send(interaction).expect(204);
    expect(write).toHaveBeenCalledTimes(3);
  });

  it('ignores IP headers from untrusted peers and rejects using the proxy as the current IP', async () => {
    app.set('trust proxy', false);
    await post('/exclusions')
      .auth(admin, { type: 'bearer' })
      .send({})
      .expect(400);
    await post('/page-view').send(view).expect(204);
    expect(write.mock.calls[0][1][7]).toBe('');
    app.set('trust proxy', 'loopback');
    await request(app.getHttpServer())
      .post('/traffic/exclusions')
      .auth(admin, { type: 'bearer' })
      .send({})
      .expect(400);
    await post('/exclusions')
      .auth(admin, { type: 'bearer' })
      .send({ address: '2001:4860:4860:0:0:0:0:8888' })
      .expect(201, {
        currentIp: '8.8.8.8',
        addresses: ['2001:4860:4860::8888'],
      });
  });

  it('separates sources, referrers and search domains', () => {
    expect(acquisition({ ...view, referrer: 'lm.facebook.com' })).toMatchObject(
      {
        channel: 'social',
        source: 'facebook.com',
        referrer: 'lm.facebook.com',
      },
    );
    expect(acquisition({ ...view, referrer: 'www.google.es' }).channel).toBe(
      'organic',
    );
    expect(
      acquisition({ ...view, referrer: 'google.com.example.org' }).channel,
    ).toBe('referral');
    expect(
      acquisition({
        ...view,
        referrer: 'google.es',
        source: 'google',
        medium: 'cpc',
      }).channel,
    ).toBe('paid');
  });
});
