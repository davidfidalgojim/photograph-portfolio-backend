# API de Javier Fidalgo Photography

API del portfolio fotográfico de Javier Fidalgo. Gestiona las publicaciones y el panel de administración, almacena la configuración editorial y procesa los formularios de contacto.

[Ver el portfolio](https://javierfidalgophoto.es) · [Repositorio del frontend](https://github.com/davidfidalgojim/photograph-portfolio-frontend)

## Qué incluye

- **Publicación fotográfica** con reportajes, categorías, galerías, portadas y ficha técnica.
- **Administración** protegida por JWT y roles, con configuración de portada, contacto y «Sobre mí».
- **Fotografías** en Cloudinary y archivos locales persistentes.
- **Contacto** por SMTP y estadísticas de visitas, procedencia e interacciones.

## Tecnología

Node.js 24, TypeScript, NestJS, MariaDB y TypeORM. La API se documenta con Swagger y se despliega con Docker Compose.

## Desarrollo local

```bash
npm ci
cp .env.example .env
```

Configura `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`, `MYSQL_ROOT_PASSWORD` y `JWT_SECRET` en `.env`. Si vas a entrar en administración, rellena también las tres variables `DEFAULT_ADMIN_*`.

```bash
docker compose up -d mariadb
npm run migration:run
npm run seed:admin
npm run start:dev
```

La API queda disponible en [localhost:3002/api](http://localhost:3002/api) y Swagger en [localhost:3002/api/docs](http://localhost:3002/api/docs). Para probar la administración, arranca el frontend y abre [localhost:5173/login](http://localhost:5173/login).

El seeder crea una cuenta administradora activa y verificada. Si vuelves a ejecutarlo con el mismo correo y usuario, conserva esa cuenta.

## Estructura

| Ruta | Contenido |
| --- | --- |
| `src/events/`, `src/event-images/`, `src/categories/` | Reportajes, fotografías y organización del catálogo |
| `src/contact-settings/`, `src/hero-photo/` | Configuración editorial y carrusel |
| `src/contact/`, `src/mail/` | Formulario de contacto y correo |
| `src/auth/`, `src/user/`, `src/role/` | Autenticación, cuentas y permisos |
| `src/traffic/` | Registro y consultas de audiencia |
| `src/migrations/` | Evolución del esquema de MariaDB |
| `public/` | Archivos servidos por la API |
| `scripts/`, `test/` | Preparación de entornos y comprobaciones de integración |

## Comprobaciones y despliegue

```bash
npm run build
npm test -- --runInBand
npm run lint
```

La [guía de despliegue](DEPLOY.md) explica cómo actualizar una instalación existente, aplicar las migraciones y conservar los archivos de `public/`. El correo, Cloudinary y la base de datos se configuran mediante variables de entorno. Usa `.env.example` como referencia para los nombres.

Desarrollo de David Fidalgo Jiménez.
