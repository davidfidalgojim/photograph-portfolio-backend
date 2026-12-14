import type { MigrationInterface, QueryRunner } from 'typeorm';

export class PortfolioEditorialAndAnalytics1796000005000 implements MigrationInterface {
  async up(db: QueryRunner): Promise<void> {
    await db.query(
      'ALTER TABLE events ADD COLUMN IF NOT EXISTS is_published tinyint(1) NOT NULL DEFAULT 1, ADD COLUMN IF NOT EXISTS featured_order int NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS published_at datetime NULL',
    );
    await db.query(
      'UPDATE events SET published_at = created_at WHERE published_at IS NULL AND is_published = 1',
    );
    await db.query(
      'ALTER TABLE categories ADD COLUMN IF NOT EXISTS isOnLanding tinyint(1) NOT NULL DEFAULT 0, ADD COLUMN IF NOT EXISTS coverImageUrl varchar(1000) NULL, ADD COLUMN IF NOT EXISTS coverPublicId varchar(500) NULL, ADD COLUMN IF NOT EXISTS display_order int NOT NULL DEFAULT 0',
    );
    if (await db.hasColumn('categories', 'lucide_icon')) {
      await db.query("ALTER TABLE categories ALTER COLUMN lucide_icon SET DEFAULT 'Camera'");
    }

    await db.query(
      'ALTER TABLE events ADD COLUMN IF NOT EXISTS slug varchar(180) NULL, ADD COLUMN IF NOT EXISTS introduction text NULL',
    );
    await db.query('ALTER TABLE contact_settings ADD COLUMN IF NOT EXISTS editorial json NULL');

    await db.query('ALTER TABLE event_images ADD COLUMN IF NOT EXISTS featured_order int NULL');

    await db.query(`
      CREATE TABLE IF NOT EXISTS traffic_stats (
        day DATE NOT NULL,
        kind ENUM('report_click', 'report_open', 'photo_view') NOT NULL,
        target_id INT NOT NULL,
        visitor BINARY(32) NOT NULL,
        hits BIGINT UNSIGNED NOT NULL DEFAULT 1,
        PRIMARY KEY (day, kind, target_id, visitor)
      ) ENGINE=InnoDB
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS traffic_sessions (
        id BINARY(32) PRIMARY KEY,
        visitor BINARY(32) NOT NULL,
        started_at DATETIME(3) NOT NULL,
        entry_path VARCHAR(200) NOT NULL,
        channel VARCHAR(24) NOT NULL,
        source VARCHAR(120) NOT NULL,
        medium VARCHAR(80) NOT NULL,
        campaign VARCHAR(120) NOT NULL,
        country CHAR(2) NOT NULL,
        device VARCHAR(16) NOT NULL,
        browser VARCHAR(24) NOT NULL,
        os VARCHAR(24) NOT NULL,
        language VARCHAR(24) NOT NULL,
        INDEX ix_traffic_sessions_date (started_at),
        INDEX ix_traffic_sessions_visitor_date (visitor, started_at)
      ) ENGINE=InnoDB
    `);
    await db.query(`
      CREATE TABLE IF NOT EXISTS traffic_page_views (
        id BINARY(32) PRIMARY KEY,
        session_id BINARY(32) NOT NULL,
        viewed_at DATETIME(3) NOT NULL,
        path VARCHAR(200) NOT NULL,
        INDEX ix_traffic_views_date (viewed_at),
        INDEX ix_traffic_views_session (session_id, viewed_at),
        CONSTRAINT fk_traffic_views_session FOREIGN KEY (session_id)
          REFERENCES traffic_sessions(id) ON DELETE CASCADE
      ) ENGINE=InnoDB
    `);
  }

  async down(): Promise<void> {
    throw new Error(
      'El esquema es aditivo. Conserva los contenidos y las estadísticas al volver a la imagen anterior.',
    );
  }
}
