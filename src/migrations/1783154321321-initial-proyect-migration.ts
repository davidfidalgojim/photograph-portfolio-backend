import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialProyectMigration1783154321321 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      create table users
      (
        id                 varchar(36)                              not null
          primary key,
        name               varchar(80)                              not null,
        surname            varchar(120)                             not null,
        username           varchar(80)                              not null,
        email              varchar(160)                             not null,
        password           varchar(255)                             not null,
        isUpmLinked        tinyint     default 0                    not null,
        upmId              varchar(255)                             null,
        upmEmail           varchar(255)                             null,
        createdAt          datetime(6) default current_timestamp(6) not null,
        updatedAt          datetime(6) default current_timestamp(6) not null on update current_timestamp(6),
        isEmailVerified    tinyint     default 0                    not null,
        isActive           tinyint     default 1                    not null,
        mustChangePassword tinyint     default 0                    not null,
        isProfileCompleted tinyint     default 1                    not null,
        constraint IDX_97672ac88f789774dd47f7c8be
          unique (email),
        constraint IDX_fe0bb3f6520ee0469504521e71
          unique (username)
      );
    `);

    await queryRunner.query(`
      create table roles
      (
        id   varchar(36) not null
          primary key,
        name varchar(50) not null,
        constraint IDX_648e3f5447f725579d7d4ffdfb
          unique (name)
      );
    `);

    await queryRunner.query(`
      create table domjudge_instances
      (
        id                int auto_increment
          primary key,
        name              varchar(150) not null,
        admin_user        varchar(150) not null,
        admin_password    text         not null,
        url_domjudge_root varchar(255) not null
      );
    `);

    await queryRunner.query(`
      create table system_configuration
      (
        id                     varchar(36)                              not null
          primary key,
        upm_client_id          varchar(255)                             null,
        upm_client_secret      text                                     null,
        upm_redirect_uri       varchar(255)                             null,
        upm_oidc_metadata_url  varchar(255)                             null,
        codeberg_client_id     varchar(255)                             null,
        codeberg_client_secret text                                     null,
        codeberg_callback_url  varchar(255)                             null,
        codeberg_base_url      varchar(255)                             null,
        codeberg_api_url       varchar(255)                             null,
        mail_host              varchar(255)                             null,
        mail_port              int                                      null,
        mail_user              varchar(255)                             null,
        mail_password          text                                     null,
        mail_from              varchar(255)                             null,
        created_at             datetime(6) default current_timestamp(6) not null,
        updated_at             datetime(6) default current_timestamp(6) not null on update current_timestamp(6)
      );
    `);

    await queryRunner.query(`
      create table codeberg_connections
      (
        id                  varchar(36)                              not null
          primary key,
        user_id             varchar(255)                             not null,
        codeberg_user_id    varchar(255)                             not null,
        codeberg_username   varchar(255)                             not null,
        codeberg_avatar_url varchar(255)                             null,
        access_token        text                                     not null,
        scope               text                                     null,
        token_type          varchar(255)                             null,
        connected_at        datetime(6) default current_timestamp(6) not null,
        updated_at          datetime(6) default current_timestamp(6) not null on update current_timestamp(6),
        constraint IDX_733ed09fb5f8d8b7c1a3302bb1
          unique (user_id),
        constraint REL_733ed09fb5f8d8b7c1a3302bb1
          unique (user_id),
        constraint FK_733ed09fb5f8d8b7c1a3302bb19
          foreign key (user_id) references users (id)
            on delete cascade
      );
    `);

    await queryRunner.query(`
      create table competitions
      (
        id                          varchar(36)                               not null
          primary key,
        domjudge_id                 varchar(255) default ''                   not null,
        shortname                   varchar(255)                              not null,
        formal_name                 varchar(255)                              not null,
        name                        varchar(255)                              not null,
        description                 longtext                                  not null,
        start_time                  datetime                                  not null,
        end_time                    datetime                                  not null,
        duration                    varchar(20)  default ''                   not null,
        activate_time               datetime                                  null,
        deactivate_time             datetime                                  null,
        scoreboard_freeze_time      datetime                                  null,
        scoreboard_thaw_time        datetime                                  null,
        scoreboard_freeze_duration  varchar(20)  default '01:00:00'           not null,
        scoreboard_type             varchar(50)  default 'pass-fail'          not null,
        allow_submit                tinyint      default 1                    not null,
        public_scoreboard           tinyint      default 1                    not null,
        open_to_all_teams           tinyint      default 1                    not null,
        runtime_as_score_tiebreaker tinyint      default 0                    not null,
        penalty_time                int          default 20                   not null,
        warning_message             varchar(500)                              null,
        registration_start_time     datetime                                  not null,
        registration_end_time       datetime                                  not null,
        team_capacity               int                                       not null,
        repository_file_name        varchar(500)                              null,
        repository_name             varchar(500)                              null,
        is_on_domjudge              tinyint      default 0                    not null,
        created_at                  datetime(6)  default current_timestamp(6) not null,
        updated_at                  datetime(6)  default current_timestamp(6) not null on update current_timestamp(6),
        domjudge_instance_id        int                                       not null,
        languages                   longtext collate utf8mb4_bin              null
          check (json_valid(\`languages\`)),
        constraint IDX_ec8532e6ca0f2fc84d8f35d127
          unique (domjudge_id),
        constraint FK_e349e0f845e2f9efddde4fb8b01
          foreign key (domjudge_instance_id) references domjudge_instances (id)
      );
    `);

    await queryRunner.query(`
      create table email_verification_tokens
      (
        id        varchar(36)                              not null
          primary key,
        token     varchar(255)                             not null,
        expiresAt datetime                                 not null,
        used      tinyint     default 0                    not null,
        createdAt datetime(6) default current_timestamp(6) not null,
        userId    varchar(36)                              null,
        constraint FK_10f285d038feb767bf7c2da14b3
          foreign key (userId) references users (id)
            on delete cascade
      );
    `);

    await queryRunner.query(`
      create table password_reset_tokens
      (
        id        varchar(36)                              not null
          primary key,
        tokenHash varchar(255)                             not null,
        expiresAt datetime                                 not null,
        usedAt    datetime                                 null,
        createdAt datetime(6) default current_timestamp(6) not null,
        userId    varchar(36)                              null,
        constraint FK_d6a19d4b4f6c62dcd29daa497e2
          foreign key (userId) references users (id)
            on delete cascade
      );
    `);

    await queryRunner.query(`
      create table refresh_tokens
      (
        id        varchar(36)                              not null
          primary key,
        tokenHash varchar(255)                             not null,
        expiresAt datetime                                 not null,
        revokedAt datetime                                 null,
        createdAt datetime(6) default current_timestamp(6) not null,
        userId    varchar(36)                              null,
        constraint FK_610102b60fea1455310ccd299de
          foreign key (userId) references users (id)
            on delete cascade
      );
    `);

    await queryRunner.query(`
      create table team
      (
        id                 int auto_increment
          primary key,
        name               varchar(255)      not null,
        description_esp    varchar(255)      not null,
        is_public          tinyint           not null,
        invitation_code    varchar(255)      null,
        is_on_domJudge     tinyint default 0 not null,
        created_by_user_id varchar(36)       not null,
        competition_id     varchar(255)      not null,
        constraint FK_5b8e6c3e157ba8a31a1210a5674
          foreign key (created_by_user_id) references users (id)
      );
    `);

    await queryRunner.query(`
      create table team_users
      (
        team_id int         not null,
        user_id varchar(36) not null,
        primary key (team_id, user_id),
        constraint FK_87bb13cad026c6b2a146b3683e9
          foreign key (user_id) references users (id)
            on update cascade on delete cascade,
        constraint FK_91dc3f199d5f371dbe2d0ee7cb7
          foreign key (team_id) references team (id)
            on update cascade on delete cascade
      );
    `);

    await queryRunner.query(`
      create index IDX_87bb13cad026c6b2a146b3683e
        on team_users (user_id);
    `);

    await queryRunner.query(`
      create index IDX_91dc3f199d5f371dbe2d0ee7cb
        on team_users (team_id);
    `);

    await queryRunner.query(`
      create table user_roles
      (
        user_id varchar(36) not null,
        role_id varchar(36) not null,
        primary key (user_id, role_id),
        constraint FK_87b8888186ca9769c960e926870
          foreign key (user_id) references users (id)
            on update cascade on delete cascade,
        constraint FK_b23c65e50a758245a33ee35fda1
          foreign key (role_id) references roles (id)
            on update cascade on delete cascade
      );
    `);

    await queryRunner.query(`
      create index IDX_87b8888186ca9769c960e92687
        on user_roles (user_id);
    `);

    await queryRunner.query(`
      create index IDX_b23c65e50a758245a33ee35fda
        on user_roles (role_id);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      drop table if exists user_roles;
    `);

    await queryRunner.query(`
      drop table if exists team_users;
    `);

    await queryRunner.query(`
      drop table if exists team;
    `);

    await queryRunner.query(`
      drop table if exists refresh_tokens;
    `);

    await queryRunner.query(`
      drop table if exists password_reset_tokens;
    `);

    await queryRunner.query(`
      drop table if exists email_verification_tokens;
    `);

    await queryRunner.query(`
      drop table if exists competitions;
    `);

    await queryRunner.query(`
      drop table if exists codeberg_connections;
    `);

    await queryRunner.query(`
      drop table if exists system_configuration;
    `);

    await queryRunner.query(`
      drop table if exists domjudge_instances;
    `);

    await queryRunner.query(`
      drop table if exists roles;
    `);

    await queryRunner.query(`
      drop table if exists users;
    `);
  }
}
