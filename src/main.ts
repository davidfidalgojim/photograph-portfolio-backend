import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import helmet from 'helmet';
import { BootstrapService } from './boostrap/bootstrap.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  app.enableCors({
    origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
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


  /**
   * A partir de aquí se añade la configuración del  Swagger / OpenAPI
   * para documentar los endpoints de la API Rest creada para el sistema Challenger
   */

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Challenger API')
    .setDescription('Documentación de la API REST del sistema Challenger')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const swaggerDocument = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('docs', app, swaggerDocument, {
    useGlobalPrefix: true,

    customSiteTitle: 'Challenger API Docs',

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
  await app.listen(port);

  console.log(`Backend running on http://localhost:${port}/${apiPrefix}`);
  console.log(
    `Swagger docs running on http://localhost:${port}/${apiPrefix}/docs`,
  );
}

bootstrap().catch((err) => {
  console.error(err);
});
