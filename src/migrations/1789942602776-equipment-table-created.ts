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

    await queryRunner.query(`
      CREATE TABLE event_equipment
      (
        event_id     int NOT NULL,
        equipment_id int NOT NULL,

        PRIMARY KEY (event_id, equipment_id),

        CONSTRAINT FK_event_equipment_event
          FOREIGN KEY (event_id)
            REFERENCES events (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE,

        CONSTRAINT FK_event_equipment_equipment
          FOREIGN KEY (equipment_id)
            REFERENCES equipment (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_event_equipment_event
        ON event_equipment (event_id);
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_event_equipment_equipment
        ON event_equipment (equipment_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP TABLE event_equipment;
    `);

    await queryRunner.query(`
      DROP TABLE equipment;
    `);
  }
}
