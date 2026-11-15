import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { RoleModule } from './role/role.module';
import { BootstrapService } from './boostrap/bootstrap.service';
import { AppController } from './app.controller';
import { CategoriesModule } from './categories/categories.module';
import { EventsModule } from './events/events.module';
import { HeroPhotoModule } from './hero-photo/hero-photo.module';
import { SocialLinksModule } from './social-link/social-links.module';
import { ContactSettingsModule } from './contact-settings/contact-settings.module';
import { InitialMigration1788198281282 } from './migrations/1788198281282-initial-migration';
import { ContactModule } from './contact/contact.module';
import { EquipmentModule } from './equipment/equipment.module';
import { EquipmentTableCreated1789942602776 } from './migrations/1789942602776-equipment-table-created';

@Module({
  controllers: [AppController],
  imports: [
    ScheduleModule.forRoot(),

    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath:
        process.env.NODE_ENV === 'production' ? '.env.production' : '.env',
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mariadb',
        host: configService.get<string>('DB_HOST'),
        port: Number(configService.get<string>('DB_PORT')),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),

        autoLoadEntities: true,

        synchronize: process.env.NODE_ENV === 'development',

        migrationsRun: !(process.env.NODE_ENV === 'development'),

        migrations: [
          InitialMigration1788198281282,
          EquipmentTableCreated1789942602776,
        ],
      }),
    }),

    UserModule,
    RoleModule,
    AuthModule,
    CategoriesModule,
    EventsModule,
    HeroPhotoModule,
    SocialLinksModule,
    ContactSettingsModule,
    ContactModule,
    EquipmentModule,
  ],
  providers: [BootstrapService],
})
export class AppModule {}
