import 'dotenv/config';
import { DataSource } from 'typeorm';

export default new DataSource({
  type: 'mariadb',

  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  synchronize: false,

  entities: ['src/**/*.entity.ts'],
  migrations: ['src/migrations/*.ts'],
});
