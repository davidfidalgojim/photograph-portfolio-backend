import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';

import { NestFactory, Reflector } from '@nestjs/core';

import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

import { NestExpressApplication } from '@nestjs/platform-express';

import { join } from 'node:path';

import helmet from 'helmet';

import { AppModule } from './app.module';

import { BootstrapService } from './bootstrap/bootstrap.service';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const trustedProxies = process.env.ANALYTICS_TRUSTED_PROXIES?.split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  if (trustedProxies?.length) app.set('trust proxy', trustedProxies);

  app.use(
    helmet({
      crossOriginResourcePolicy: {
        policy: 'cross-origin',
      },
    }),
  );

  app.useStaticAssets(join(process.cwd(), 'public'));

  const frontendOrigin = process.env.FRONTEND_URL
    ? new URL(process.env.FRONTEND_URL).origin
    : undefined;
  app.enableCors({
    origin: [
      ...(frontendOrigin ? [frontendOrigin] : []),
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:5175',
    ],
    credentials: true,
  });

  const apiPrefix = process.env.API_PREFIX ?? 'api';

  app.setGlobalPrefix(apiPrefix, {
    exclude: ['sso-callback', 'sso-logout', 'sso-login', 'sso-login/debug'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,

      forbidNonWhitelisted: true,

      transform: true,
    }),
  );

  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Portfolio API')
    .setDescription('Documentación de la API REST del portfolio fotográfico')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('docs', app, swaggerDocument, {
    useGlobalPrefix: true,

    customSiteTitle: 'Portfolio API Docs',

    customCss: `
        .topbar {
          display: none !important;
        }

        .swagger-ui .info {
          margin: 40px 0;
        }

        .swagger-ui .info .title {
          font-size: 36px;
          font-weight: 700;
        }

        .swagger-ui .info .description {
          font-size: 16px;
        }
      `,

    swaggerOptions: {
      persistAuthorization: true,

      docExpansion: 'none',

      defaultModelsExpandDepth: -1,
    },
  });

  const bootstrapService = app.get(BootstrapService);

  await bootstrapService.createDefaultAdmin();

  const port = process.env.PORT ?? 3002;

  await app.listen(
    port,
    process.env.BIND_HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : 'localhost'),
  );

  console.log(`Backend running on http://localhost:${port}/${apiPrefix}`);

  console.log(`Swagger docs running on http://localhost:${port}/${apiPrefix}/docs`);

  console.log(`Static assets running on http://localhost:${port}/assets`);
}

bootstrap().catch((err) => {
  console.error(err);
  process.exit(1);
});
