# 🚀 Backend del proyecto PIE — Challenger 2026

## Descripción del proyecto

**Challenger** es una plataforma diseñada para facilitar la preparación y gestión de competiciones de programación antes de su publicación en **DOMjudge**.

La plataforma centraliza en un único sistema todas las tareas previas a una competición: creación y configuración de competiciones, inscripción de participantes, gestión de equipos, preparación de problemas y envío automatizado de la información a DOMjudge.

De esta forma, Challenger actúa como una capa de administración complementaria a DOMjudge, simplificando el proceso de organización y reduciendo la necesidad de configurar manualmente cada competición directamente en el sistema de evaluación.

## Flujo de trabajo

El flujo habitual de una competición en Challenger es el siguiente:

```text
Creación de la competición
            ↓
Inscripción de participantes
            ↓
Creación y gestión de equipos
            ↓
Preparación y configuración de problemas
            ↓
Revisión de la competición
            ↓
Publicación automatizada en DOMjudge
```

## Funcionalidades principales

- Creación y configuración de competiciones.
- Gestión de fechas, visibilidad y periodos de inscripción.
- Inscripción de participantes en competiciones.
- Creación y gestión de equipos.
- Consulta y revisión de los miembros de cada equipo.
- Creación y administración de problemas de programación.
- Gestión de enunciados, casos de prueba y archivos asociados.
- Asociación de problemas a una competición.
- Subida automatizada de competiciones, equipos y problemas a DOMjudge.
- Gestión de diferentes instancias de DOMjudge.
- Generación de presentaciones con los resultados y equipos ganadores.
- Administración centralizada de la configuración del sistema.

## Integración con DOMjudge

[DOMjudge](https://www.domjudge.org/) es el sistema encargado de ejecutar las competiciones, recibir los envíos de los participantes y evaluar automáticamente sus soluciones.

Challenger se utiliza principalmente durante la fase previa de preparación. Una vez configurados la competición, los participantes, los equipos y los problemas, la plataforma permite transferir toda esta información a DOMjudge de forma automatizada.

Challenger no sustituye a DOMjudge, sino que lo complementa proporcionando una interfaz centralizada para organizar y preparar todos los elementos necesarios antes del inicio de una competición.

## Gestión de múltiples instancias de DOMjudge

Challenger permite configurar y utilizar diferentes instancias de DOMjudge desde una misma plataforma.

Cada instancia mantiene su propia configuración y sus datos asociados, lo que permite trabajar de forma independiente con distintos servidores, competiciones u organizaciones.

Esto permite, por ejemplo, separar:

- Entornos de desarrollo, pruebas y producción.
- Competiciones pertenecientes a diferentes organizaciones.
- Servidores de DOMjudge con configuraciones independientes.
- Datos y credenciales asociados a cada instancia.

---

# 📁 Estructura del proyecto

```text
backend/
├── src/
│   ├── auth/
│   ├── bootstrap/
│   ├── codeberg/
│   ├── competition/
│   ├── crypto-aes/
│   ├── dom-judge-instance/
│   ├── domJudgeApi/
│   ├── mail/
│   ├── migrations/
│   ├── role/
│   ├── sso-upm/
│   ├── system-configuration/
│   ├── team/
│   ├── user/
│   ├── app.module.ts
│   ├── data-source.ts
│   ├── main.ts
│   └── utils.ts
├── test/
├── .dockerignore
├── .env
├── .env.example
├── .gitignore
├── .prettierrc
├── docker-compose.prod.yml
├── docker-compose.yml
├── Dockerfile
├── interfaces.ts
├── nest-cli.json
├── package.json
├── package-lock.json
├── README.md
├── tsconfig.build.json
└── tsconfig.json
```
## Descripción de la estructura

El backend de Challenger está desarrollado con NestJS y organizado por módulos. Cada carpeta dentro de `src/` agrupa la lógica relacionada con una funcionalidad concreta de la aplicación.

### Módulos principales

| Módulo | Descripción |
|---|---|
| `auth` | Gestiona la autenticación local, la generación de tokens JWT y la protección de rutas. |
| `bootstrap` | Contiene la lógica de inicialización de datos y configuración básica del sistema. |
| `codeberg` | Gestiona la integración con Codeberg, incluyendo la autenticación OAuth y el acceso a repositorios. |
| `competition` | Contiene la lógica de creación, configuración y gestión de competiciones. |
| `crypto-aes` | Proporciona los servicios de cifrado y descifrado utilizados para proteger credenciales sensibles. |
| `dom-judge-instance` | Gestiona las distintas instancias de DOMjudge configuradas en Challenger. |
| `domJudgeApi` | Contiene la comunicación con la API de DOMjudge y la lógica de envío automatizado de competiciones, equipos y problemas. |
| `mail` | Gestiona la configuración y el envío de correos electrónicos. |
| `migrations` | Contiene las migraciones de base de datos utilizadas para actualizar su estructura. |
| `role` | Gestiona los roles y permisos de los usuarios. |
| `sso-upm` | Implementa la autenticación institucional mediante el sistema SSO de la UPM. |
| `system-configuration` | Centraliza la configuración general de servicios externos como UPM, Codeberg y correo electrónico. |
| `team` | Gestiona la creación de equipos, sus miembros y su relación con las competiciones. |
| `user` | Gestiona los usuarios, sus perfiles, inscripciones y datos asociados. |

### Archivos principales

| Archivo | Descripción |
|---|---|
| `app.module.ts` | Módulo raíz de la aplicación NestJS. |
| `main.ts` | Punto de entrada principal del backend. |
| `data-source.ts` | Define la configuración de TypeORM y la conexión con la base de datos. |
| `utils.ts` | Contiene funciones auxiliares reutilizadas en distintas partes de la aplicación. |
| `.env.example` | Plantilla con las variables de entorno necesarias para ejecutar el proyecto. |
| `docker-compose.yml` | Define los servicios y contenedores utilizados en el entorno de desarrollo. |
| `docker-compose.prod.yml` | Define la configuración de contenedores utilizada en producción. |
| `Dockerfile` | Contiene las instrucciones necesarias para construir la imagen Docker del backend. |
| `package.json` | Incluye las dependencias, scripts y metadatos del proyecto. |
| `tsconfig.json` | Configuración general de TypeScript. |
| `tsconfig.build.json` | Configuración de TypeScript utilizada durante la compilación. |
| `nest-cli.json` | Configuración de la CLI de NestJS. |
| `interfaces.ts` | Contiene interfaces compartidas utilizadas por diferentes módulos. |
| `README.md` | Documentación principal del proyecto. |
---

## 🛠️ Instalación y ejecución en desarrollo

### Requisitos previos

Antes de iniciar el proyecto, asegúrate de tener instalado:

- [Node.js](https://nodejs.org/)
- npm
- Una base de datos compatible con la configuración del proyecto

### 1. Acceder al directorio del backend

```bash
cd backend
```

### 2. Instalar las dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

Crea un archivo `.env` a partir del archivo `.env.example` incluido en el proyecto.

En Linux o macOS:

```bash
cp .env.example .env
```

En Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Después, completa las variables necesarias dentro del archivo `.env`, especialmente las relacionadas con:

- La conexión a la base de datos.
- La autenticación mediante JWT.
- Las instancias de DOMjudge.
- La integración con Codeberg.
- El inicio de sesión institucional de la UPM.
- El servicio de correo electrónico.

> Algunas configuraciones, como las credenciales de Codeberg, UPM o correo electrónico, también pueden establecerse posteriormente desde la interfaz de administración de Challenger.

### 4. Preparar la base de datos

Asegúrate de que la base de datos configurada en el archivo `.env` esté creada, disponible y accesible antes de iniciar el backend.

Las tablas y cambios de estructura se gestionan mediante las migraciones incluidas en el proyecto.

### 5. Iniciar el servidor en modo desarrollo

```bash
npm run start:dev
```

El servidor se iniciará en modo desarrollo y se reiniciará automáticamente cuando se detecten cambios en el código fuente.

La aplicación estará disponible en el puerto configurado mediante la variable `PORT` del archivo `.env`.

Por ejemplo:

```text
http://localhost:3000
```

### Inicio rápido

```bash
cd backend
npm install
cp .env.example .env
npm run start:dev
```

> Antes de ejecutar el último comando, revisa y completa las variables necesarias en el archivo `.env`.

---

# 🔑 Variables de entorno

Archivo `.env`:

```env
PORT=3002

DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=app_user
DB_PASSWORD=app_pass
DB_NAME=app_db

MYSQL_ROOT_PASSWORD=root
MYSQL_DATABASE=app_db
MYSQL_USER=app_user
MYSQL_PASSWORD=app_pass

JWT_SECRET=tu_secret

DOMJUDGE_API_URL=http://localhost:8080/api/v4
DOMJUDGE_API_USER=admin
DOMJUDGE_API_PASSWORD=admin123
```

# 📦 Conexión cliente

Para visualizar las tablas y su contenido podemos utilizar clientes como datagrip, para realizar la conexión al servicio utilizaremos las siguientes credenciales

```env
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=app_user
DB_PASSWORD=app_pass
DB_NAME=app_db
```

---

# ▶️ Ejecutar en desarrollo

```bash
npm run start:dev
```

Disponible en:

```
http://localhost:3002/api
```

---

# 📦 Scripts

```bash
npm run start:dev     # Desarrollo
npm run build         # Build
npm run start:prod    # Producción
npm run lint          # Linter
```

---

# 🔐 Autenticación

- JWT Access Token
- Refresh Tokens almacenados en DB
- Sistema de revocación de tokens

Entidad clave:

```
RefreshToken
```

---

# 🧩 Módulos principales

## 🔐 Auth
- Login
- Register
- Refresh token
- Logout

## 👤 User
- Gestión de usuarios
- Roles

## 👥 Team
- Crear equipo
- Unirse
- Abandonar equipo
- Gestión de miembros

## 🏆 Competitions
- Crear competición
- Obtener competiciones
- Integración con DOMjudge

## 🌐 DOMjudge API
- Sincronización de equipos
- Creación automática de usuarios en DOMjudge

---

# 🗄️ Base de datos

- Motor: **MariaDB**
- ORM: **TypeORM**
- Relaciones:
  - User ↔ Team
  - Team ↔ Competition
  - User ↔ RefreshToken

---

# 🐳 Docker

## ▶️ Levantar servicios

```bash
docker compose up -d
```

---

## 🔧 Servicios incluidos

### MariaDB

- Puerto: `3309`
- Persistencia con volumen

### Backend

- Puerto: `3002`
- Conectado a MariaDB

---

## 📡 Acceso

```
http://localhost:3002/api
```

---

# 🧪 Flujo recomendado

## Desarrollo

```bash
npm run start:dev
```

## Con Docker

```bash
docker compose up -d
```

## Rebuild completo

```bash
docker compose down -v
docker compose up --build -d
```

---

# 👨‍💻 Autor

Proyecto desarrollado para **PIE Challenger** con ❤️ del equipo **Challenger**

