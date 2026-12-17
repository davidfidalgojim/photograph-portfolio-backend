import type { DataSourceOptions } from 'typeorm';
import { InitialMigration1788198281282 } from './migrations/1788198281282-initial-migration';
import { EquipmentTableCreated1789942602776 } from './migrations/1789942602776-equipment-table-created';
import { PortfolioEditorialAndAnalytics1796000005000 } from './migrations/1796000005000-portfolio-editorial-and-analytics';
import { TrafficAttribution1797500000000 } from './migrations/1797500000000-traffic-attribution';

type ReadEnv = (key: string) => string | undefined;

export function databaseEnvFiles(): string[] {
  return process.env.NODE_ENV === 'production' ? ['.env.production', '.env'] : ['.env'];
}

export function databaseOptions(read: ReadEnv): DataSourceOptions {
  const port = Number(read('DB_PORT') ?? 3306);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('DB_PORT debe ser un puerto válido.');
  }

  return {
    type: 'mariadb',
    host: read('DB_HOST') || 'localhost',
    port,
    username: read('DB_USERNAME'),
    password: read('DB_PASSWORD'),
    database: read('DB_NAME'),
    synchronize: false,
    migrations: [
      InitialMigration1788198281282,
      EquipmentTableCreated1789942602776,
      PortfolioEditorialAndAnalytics1796000005000,
      TrafficAttribution1797500000000,
    ],
  };
}

export function shouldRunMigrations(read: ReadEnv): boolean {
  const setting = read('RUN_MIGRATIONS')?.trim().toLowerCase();
  if (!setting) return read('NODE_ENV') === 'production';
  if (setting === 'true' || setting === 'false') return setting === 'true';
  throw new Error('RUN_MIGRATIONS debe ser true o false.');
}
