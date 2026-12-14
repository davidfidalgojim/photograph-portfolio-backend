import { config } from 'dotenv';
import { join } from 'node:path';
import { DataSource } from 'typeorm';
import { databaseEnvFiles, databaseOptions } from './database.config';

config({ path: databaseEnvFiles() });

export default new DataSource({
  ...databaseOptions((key) => process.env[key]),
  entities: [join(__dirname, '**', '*.entity.{ts,js}')],
});
