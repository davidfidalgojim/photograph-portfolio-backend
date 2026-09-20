import { MigrationInterface, QueryRunner } from 'typeorm';

export class EquipmentTableCreated1789942602776 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE equipment
      (
        id   int          NOT NULL AUTO_INCREMENT,
        name varchar(100) NOT NULL,
        type enum(
          'camera',
          'objective'
        ) NOT NULL,

        PRIMARY KEY (id)
      ) ENGINE=InnoDB;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE equipment;
    `);
  }
}
