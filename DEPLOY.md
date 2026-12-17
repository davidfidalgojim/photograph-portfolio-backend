# Despliegue en producción

La actualización conserva las dos migraciones que ya existen en producción. La tercera, `PortfolioEditorialAndAnalytics1796000005000`, añade el esquema de publicaciones, configuración editorial y estadísticas. Si una instalación recibió parte de esos cambios, la migración reutiliza las columnas y tablas que ya existen.

## Variables y almacenamiento

- Mantén el mismo proyecto de Compose y los contenedores `javier-api`, `javier-mariadb` y `javier-frontend`. Mantén también la red externa `web-proxy`.
- El volumen de datos sigue siendo `javier-mariadb-data`. El montaje de `/app/public/assets/hero` sigue usando el volumen `javier_hero_assets` del proyecto.
- Configura `BACKEND_PUBLIC_DIR` en el `.env` del backend con la ruta absoluta de la carpeta persistente que el contenedor verá como `/app/public`. Debe existir antes de arrancar. Si ya guardas los contenidos en una carpeta del servidor, usa esa ruta y completa los archivos que estén solo en el contenedor actual.
- `FRONTEND_URL` es la URL pública del frontend. `PUBLIC_ASSET_ORIGIN` y el argumento de compilación `VITE_API_URL` apuntan a la URL pública de la API. Ajusta `ANALYTICS_TRUSTED_PROXIES` si la API recibe conexiones a través de un proxy que controla `X-Forwarded-For`.
- Conserva las credenciales de MariaDB, las claves JWT y la configuración actual de Cloudinary y correo. En producción, el formulario de contacto requiere `SMTP_HOST`, `SMTP_USER` y `SMTP_PASSWORD` para arrancar, y `SMTP_FROM` para enviar. El destinatario es el correo guardado en Contacto y redes. Si ese campo está vacío, el servidor usa `CONTACT_EMAIL`. El correo de cuentas usa las variables `MAIL_*`.
- Docker carga el `.env` del backend e inyecta el host y puerto internos de MariaDB. El backend usa `RUN_MIGRATIONS=true` por defecto en producción. Puedes configurar `false` cuando apliques las migraciones explícitamente mediante la CLI. El arranque y la CLI comparten la misma lista y configuración de base de datos.

## IP pública, países y tráfico interno

La migración `TrafficAttribution1797500000000` añade la lista de exclusiones y la procedencia de las nuevas sesiones. Las visitas anteriores siguen visibles con los datos que tenían.

1. Identifica el contenedor que recibe las conexiones públicas y reenvía las peticiones de la API. Si comparte la red Docker de producción con la API, sus direcciones se pueden consultar en el servidor.

   ```bash
   docker network inspect web-proxy --format '{{range .Containers}}{{println .Name .IPv4Address .IPv6Address}}{{end}}'
   ```

2. Pon en el `.env` del backend la dirección interna del proxy autorizado en `ANALYTICS_TRUSTED_PROXIES`. Usa su IP exacta o un rango dedicado a proxies controlados. Si se recrea el proxy con otra IP, actualiza el valor o pídele a Docker una dirección estable. Para acceso directo a la API, deja la variable vacía.
3. En el primer Nginx que recibe una conexión directa del público, establece `proxy_set_header X-Forwarded-For $remote_addr;` en la ubicación de la API para sobrescribir cabeceras enviadas por el cliente. Si hay un CDN u otro proxy delante, configura primero la IP real según ese proveedor y limita la confianza a los saltos controlados. [Express detrás de proxies](https://expressjs.com/guide/behind-proxies/).
4. Recrea el backend al desplegar para cargar el `.env` y la migración. En **Estadísticas → Excluir tráfico interno**, comprueba que la IP detectada corresponda a la conexión pública. Desde ahí se puede excluir esa IP y añadir o retirar otras. Las coincidencias son por IP exacta y afectan a todas las personas que salen a internet desde esa IP. La geolocalización se realiza localmente. Solo se guardan las IP que un administrador añade a la lista, además del país estimado de cada nueva visita.

Los navegadores y aplicaciones pueden omitir el referente. Usa enlaces con `utm_source`, `utm_medium` y `utm_campaign` en campañas cuyos enlaces controles. [Política de referentes del navegador](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Referrer-Policy).

## Actualización de una instalación existente

Ejecuta estos pasos en el servidor desde los directorios habituales, con los mismos nombres de proyecto y los `.env` actuales. El ejemplo usa `/srv/javier-portfolio/public` como carpeta persistente del backend.

1. En el repositorio del backend, guarda las referencias de las imágenes actuales y compila la nueva imagen antes de parar el servicio.

   ```bash
   umask 077
   backup="/srv/javier-portfolio/backups/$(date +%Y%m%d-%H%M%S)"
   public_dir="/srv/javier-portfolio/public"
   mkdir -p "$backup/backend-public" "$public_dir"
   docker image tag "$(docker inspect --format '{{.Image}}' javier-api)" javier-portfolio-api:pre-update
   docker image tag "$(docker inspect --format '{{.Image}}' javier-frontend)" javier-portfolio-web:pre-update
   docker compose -f docker-compose.prod.yml config --quiet
   docker compose -f docker-compose.prod.yml build backend
   ```

2. Para la API en la ventana de mantenimiento, guarda sus archivos actuales y haz una copia de la base. El usuario y contraseña de MariaDB se leen dentro del contenedor. Copia al directorio persistente los archivos que falten y revisa cualquier archivo con el mismo nombre que difiera entre ambas carpetas.

   ```bash
   docker compose -f docker-compose.prod.yml stop backend
   docker cp javier-api:/app/public/. "$backup/backend-public/"
   docker exec javier-mariadb sh -ec      'exec mariadb-dump --single-transaction --routines --triggers -u root -p"$MARIADB_ROOT_PASSWORD" "$MARIADB_DATABASE"'      > "$backup/portfolio.sql"
   test -s "$backup/portfolio.sql"
   cp -an "$backup/backend-public/." "$public_dir/"
   ```

   Confirma el contenido de la copia y el historial de migraciones antes de seguir. Las entradas `InitialMigration1788198281282` y `EquipmentTableCreated1789942602776` deben figurar en la tabla `migrations` de la base existente.

   ```bash
   docker exec javier-mariadb sh -ec      'exec mariadb -u root -p"$MARIADB_ROOT_PASSWORD" "$MARIADB_DATABASE" -e "SELECT timestamp, name FROM migrations ORDER BY id"'
   ```

3. Recrea solo el backend y comprueba su estado y los registros. La comprobación de salud empieza a responder cuando la API ha terminado de arrancar.

   ```bash
   docker compose -f docker-compose.prod.yml up -d --no-deps --wait backend
   docker compose -f docker-compose.prod.yml logs --tail 100 backend
   ```

4. Desde el repositorio del frontend, compila y actualiza la web con el mismo dominio de API que ya usas.

   El `public/` del repositorio del frontend se empaqueta en la imagen. Si añadiste ficheros manualmente al contenedor frontend, cópialos antes de recrearlo con `docker cp javier-frontend:/usr/share/nginx/html/. /ruta/de/copia/` y recupera solo tus ficheros junto al código fuente. Los JS y CSS compilados se generan con cada build.

   ```bash
   docker compose -f docker-compose.prod.yml config --quiet
   docker compose -f docker-compose.prod.yml up -d --build frontend
   ```

5. Abre una publicación antigua, su galería, el carrusel y el panel de administración. Comprueba también un archivo que ya tuvieras en `public` y el sitemap público.

Para volver atrás, usa las imágenes etiquetadas antes de actualizar y la configuración previa de cada servicio. Conserva el esquema ampliado, el volumen de MariaDB y el directorio de archivos persistentes. La migración consolidada rechaza el rollback destructivo.
