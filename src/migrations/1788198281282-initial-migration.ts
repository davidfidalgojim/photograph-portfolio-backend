import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration1788198281282 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    /*
     * =========================================================
     * USERS
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE users
      (
        id                  varchar(36)                              NOT NULL,
        name                varchar(80)                              NOT NULL,
        surname             varchar(120)                             NOT NULL,
        username            varchar(80)                              NOT NULL,
        email               varchar(160)                             NOT NULL,
        password            varchar(255)                             NOT NULL,

        isUpmLinked         tinyint(1)  DEFAULT 0                    NOT NULL,
        upmId               varchar(255)                             NULL,
        upmEmail            varchar(255)                             NULL,

        createdAt           datetime(6) DEFAULT CURRENT_TIMESTAMP(6) NOT NULL,
        updatedAt           datetime(6) DEFAULT CURRENT_TIMESTAMP(6) NOT NULL
          ON UPDATE CURRENT_TIMESTAMP(6),

        isEmailVerified     tinyint(1)  DEFAULT 0                    NOT NULL,
        isActive            tinyint(1)  DEFAULT 1                    NOT NULL,
        mustChangePassword  tinyint(1)  DEFAULT 0                    NOT NULL,
        isProfileCompleted  tinyint(1)  DEFAULT 1                    NOT NULL,

        PRIMARY KEY (id),

        CONSTRAINT IDX_97672ac88f789774dd47f7c8be
          UNIQUE (email),

        CONSTRAINT IDX_fe0bb3f6520ee0469504521e71
          UNIQUE (username)
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * ROLES
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE roles
      (
        id   varchar(36) NOT NULL,
        name varchar(50) NOT NULL,

        PRIMARY KEY (id),

        CONSTRAINT IDX_648e3f5447f725579d7d4ffdfb
          UNIQUE (name)
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * USER ROLES
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE user_roles
      (
        user_id varchar(36) NOT NULL,
        role_id varchar(36) NOT NULL,

        PRIMARY KEY (user_id, role_id),

        CONSTRAINT FK_87b8888186ca9769c960e926870
          FOREIGN KEY (user_id)
            REFERENCES users (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE,

        CONSTRAINT FK_b23c65e50a758245a33ee35fda1
          FOREIGN KEY (role_id)
            REFERENCES roles (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_87b8888186ca9769c960e92687
        ON user_roles (user_id);
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_b23c65e50a758245a33ee35fda
        ON user_roles (role_id);
    `);

    /*
     * =========================================================
     * EMAIL VERIFICATION TOKENS
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE email_verification_tokens
      (
        id        varchar(36)                              NOT NULL,
        token     varchar(255)                             NOT NULL,
        expiresAt datetime                                 NOT NULL,
        used      tinyint(1)  DEFAULT 0                    NOT NULL,
        createdAt datetime(6) DEFAULT CURRENT_TIMESTAMP(6) NOT NULL,
        userId    varchar(36)                              NULL,

        PRIMARY KEY (id),

        CONSTRAINT FK_10f285d038feb767bf7c2da14b3
          FOREIGN KEY (userId)
            REFERENCES users (id)
            ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * PASSWORD RESET TOKENS
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE password_reset_tokens
      (
        id         varchar(36)                              NOT NULL,
        tokenHash  varchar(255)                             NOT NULL,
        expiresAt  datetime                                 NOT NULL,
        usedAt     datetime                                 NULL,
        createdAt  datetime(6) DEFAULT CURRENT_TIMESTAMP(6) NOT NULL,
        userId     varchar(36)                              NULL,

        PRIMARY KEY (id),

        CONSTRAINT FK_d6a19d4b4f6c62dcd29daa497e2
          FOREIGN KEY (userId)
            REFERENCES users (id)
            ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * REFRESH TOKENS
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE refresh_tokens
      (
        id         varchar(36)                              NOT NULL,
        tokenHash  varchar(255)                             NOT NULL,
        expiresAt  datetime                                 NOT NULL,
        revokedAt  datetime    DEFAULT NULL                 NULL,
        createdAt  datetime(6) DEFAULT CURRENT_TIMESTAMP(6) NOT NULL,
        userId     varchar(36)                              NULL,

        PRIMARY KEY (id),

        CONSTRAINT FK_refresh_tokens_user
          FOREIGN KEY (userId)
            REFERENCES users (id)
            ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * CATEGORIES
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE categories
      (
        id          int          NOT NULL AUTO_INCREMENT,
        name_esp    varchar(100) NOT NULL,
        name_eng    varchar(100) NOT NULL,
        lucide_icon varchar(100) NOT NULL,

        PRIMARY KEY (id)
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * CONTACT SETTINGS
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE contact_settings
      (
        id         int          NOT NULL AUTO_INCREMENT,
        email      varchar(255) NOT NULL,

        created_at timestamp(6)
          DEFAULT CURRENT_TIMESTAMP(6)
                                NOT NULL,

        updated_at timestamp(6)
          DEFAULT CURRENT_TIMESTAMP(6)
                                NOT NULL
          ON UPDATE CURRENT_TIMESTAMP(6),

        PRIMARY KEY (id)
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * SOCIAL LINKS
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE social_links
      (
        id          int           NOT NULL AUTO_INCREMENT,
        name        varchar(100)  NOT NULL,
        lucide_icon varchar(100)  NOT NULL,
        url         varchar(1000) NOT NULL,

        is_active   tinyint(1)
          DEFAULT 1
          NOT NULL,

        sort_order  int
          DEFAULT 0
                                  NOT NULL,

        created_at timestamp(6)
          DEFAULT CURRENT_TIMESTAMP(6)
                                  NOT NULL,

        updated_at timestamp(6)
          DEFAULT CURRENT_TIMESTAMP(6)
                                  NOT NULL
          ON UPDATE CURRENT_TIMESTAMP(6),

        PRIMARY KEY (id)
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * HERO PHOTOS
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE hero_photos
      (
        id          varchar(36)                              NOT NULL,
        image_url   varchar(500)                             NOT NULL,
        alt         varchar(255)                             NULL,

        sort_order  int
          DEFAULT 0
                                                             NOT NULL,

        enabled     tinyint(1)
          DEFAULT 1
          NOT NULL,

        created_at  datetime(6)
          DEFAULT CURRENT_TIMESTAMP(6)
          NOT NULL,

        updated_at  datetime(6)
          DEFAULT CURRENT_TIMESTAMP(6)
          NOT NULL
          ON UPDATE CURRENT_TIMESTAMP(6),

        PRIMARY KEY (id)
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * EVENTS
     *
     * Primero se crea SIN la foreign key de front_page_image_id
     * porque event_images todavía no existe.
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE events
      (
        id                  int          NOT NULL AUTO_INCREMENT,

        title_esp           varchar(255) NOT NULL,
        title_eng           varchar(255) NOT NULL,

        description_esp     text         NOT NULL,
        description_eng     text         NOT NULL,

        event_date          date         NOT NULL,
        location            varchar(255) NOT NULL,

        is_selected         tinyint(1)
          DEFAULT 1
          NOT NULL,

        front_page_image_id int
          NULL,

        created_at timestamp(6)
          DEFAULT CURRENT_TIMESTAMP(6)
          NOT NULL,

        updated_at timestamp(6)
          DEFAULT CURRENT_TIMESTAMP(6)
          NOT NULL
          ON UPDATE CURRENT_TIMESTAMP(6),

        PRIMARY KEY (id),

        CONSTRAINT UQ_events_front_page_image
          UNIQUE (front_page_image_id)
      ) ENGINE=InnoDB;
    `);

    /*
     * =========================================================
     * EVENT IMAGES
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE event_images
      (
        id         int          NOT NULL AUTO_INCREMENT,

        asset_id   varchar(255) NOT NULL,
        public_id  varchar(500) NOT NULL,
        secure_url text         NOT NULL,

        width      int          NOT NULL,
        height     int          NOT NULL,

        format     varchar(30)  NOT NULL,

        bytes      int
          NULL,

        sort_order int
          DEFAULT 0
                                NOT NULL,

        alt_esp    varchar(255)
          NULL,

        alt_eng    varchar(255)
          NULL,

        created_at timestamp(6)
          DEFAULT CURRENT_TIMESTAMP(6)
                                NOT NULL,

        event_id int
          NULL,

        PRIMARY KEY (id),

        CONSTRAINT IDX_369bfaec2a4820008ae407ef12
          UNIQUE (public_id),

        CONSTRAINT IDX_8040f2cf970e6588507d4d59c7
          UNIQUE (asset_id),

        CONSTRAINT FK_3f568b3abb8e48a2321d41db3fa
          FOREIGN KEY (event_id)
            REFERENCES events (id)
            ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    /*
     * Ahora que event_images existe podemos crear
     * la FK de front_page_image_id.
     */

    await queryRunner.query(`
      ALTER TABLE events
        ADD CONSTRAINT FK_events_front_page_image
          FOREIGN KEY (front_page_image_id)
            REFERENCES event_images (id)
            ON DELETE SET NULL;
    `);

    /*
     * =========================================================
     * EVENT CATEGORIES
     * =========================================================
     */

    await queryRunner.query(`
      CREATE TABLE event_categories
      (
        event_id    int NOT NULL,
        category_id int NOT NULL,

        PRIMARY KEY (event_id, category_id),

        CONSTRAINT FK_event_categories_event
          FOREIGN KEY (event_id)
            REFERENCES events (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE,

        CONSTRAINT FK_event_categories_category
          FOREIGN KEY (category_id)
            REFERENCES categories (id)
            ON UPDATE CASCADE
            ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_event_categories_event
        ON event_categories (event_id);
    `);

    await queryRunner.query(`
      CREATE INDEX IDX_event_categories_category
        ON event_categories (category_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    /*
     * =========================================================
     * EVENT CATEGORIES
     * =========================================================
     */

    await queryRunner.query(`
      DROP TABLE event_categories;
    `);

    /*
     * =========================================================
     * EVENTS / EVENT IMAGES
     * =========================================================
     */

    await queryRunner.query(`
      ALTER TABLE events
      DROP FOREIGN KEY FK_events_front_page_image;
    `);

    await queryRunner.query(`
      DROP TABLE event_images;
    `);

    await queryRunner.query(`
      DROP TABLE events;
    `);

    /*
     * =========================================================
     * RESTO DE CONFIGURACIÓN
     * =========================================================
     */

    await queryRunner.query(`
      DROP TABLE social_links;
    `);

    await queryRunner.query(`
      DROP TABLE contact_settings;
    `);

    await queryRunner.query(`
      DROP TABLE hero_photos;
    `);

    await queryRunner.query(`
      DROP TABLE categories;
    `);

    /*
     * =========================================================
     * AUTH
     * =========================================================
     */

    await queryRunner.query(`
      DROP TABLE refresh_tokens;
    `);

    await queryRunner.query(`
      DROP TABLE password_reset_tokens;
    `);

    await queryRunner.query(`
      DROP TABLE email_verification_tokens;
    `);

    await queryRunner.query(`
      DROP TABLE user_roles;
    `);

    await queryRunner.query(`
      DROP TABLE roles;
    `);

    await queryRunner.query(`
      DROP TABLE users;
    `);
  }
}
