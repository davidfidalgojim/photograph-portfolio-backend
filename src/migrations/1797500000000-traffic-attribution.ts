import type { MigrationInterface, QueryRunner } from 'typeorm';

export class TrafficAttribution1797500000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS traffic_excluded_ips (
        address VARCHAR(45) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY
      ) ENGINE=InnoDB
    `);
    await queryRunner.query(`
      ALTER TABLE traffic_sessions
      ADD COLUMN IF NOT EXISTS referrer_host VARCHAR(120) NULL
    `);
  }

  async down(queryRunner: QueryRunner) {
    await queryRunner.query(
      'ALTER TABLE traffic_sessions DROP COLUMN IF EXISTS referrer_host',
    );
    await queryRunner.query('DROP TABLE IF EXISTS traffic_excluded_ips');
  }
}
