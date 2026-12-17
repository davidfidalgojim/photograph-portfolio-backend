import { databaseEnvFiles, databaseOptions, shouldRunMigrations } from './database.config';
import { TrafficAudience } from './traffic/traffic-audience.service';
import { TrafficController } from './traffic/traffic.controller';
import { TrafficFilter } from './traffic/traffic-filter.service';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { RoleModule } from './role/role.module';
import { BootstrapService } from './bootstrap/bootstrap.service';
import { AppController } from './app.controller';
import { CategoriesModule } from './categories/categories.module';
import { EventsModule } from './events/events.module';
import { HeroPhotoModule } from './hero-photo/hero-photo.module';
import { SocialLinksModule } from './social-link/social-links.module';
import { ContactSettingsModule } from './contact-settings/contact-settings.module';
import { ContactModule } from './contact/contact.module';
import { EquipmentModule } from './equipment/equipment.module';

@Module({
  controllers: [AppController, TrafficController],
  imports: [
    ScheduleModule.forRoot(),

    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: databaseEnvFiles(),
    }),

    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        ...databaseOptions((key) => config.get<string>(key)),
        autoLoadEntities: true,
        migrationsRun: shouldRunMigrations((key) => config.get<string>(key)),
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
  providers: [BootstrapService, TrafficAudience, TrafficFilter],
})
export class AppModule {}
