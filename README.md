# 📸 Backend Portfolio Fotografía

Backend para el sistema web de un **portfolio personal de fotografía**, desarrollado con **TypeScript** y **MariaDB**.

Permite gestionar el contenido del portfolio, incluyendo eventos fotográficos, fotografías, categorías y redes sociales.

## ✨ Funcionalidades

* 📅 Gestión de eventos fotográficos
* 📷 Gestión de fotografías
* 🗂️ Gestión de categorías
* 🌐 Gestión de redes sociales
* 🗄️ Persistencia de datos con MariaDB

## 🛠️ Tecnologías

* **TypeScript**
* **Node.js**
* **MariaDB**

## Producción

Consulta [DEPLOY.md](DEPLOY.md) para actualizar Docker, conservar los archivos de `public/` y aplicar las migraciones.

## 🚀 Instalación

Clona el repositorio:

```bash
git clone <url-del-repositorio>
cd <nombre-del-repositorio>
```

Instala las dependencias:

```bash
npm install
```

Configura las variables de entorno necesarias para la conexión con la base de datos.

Ejemplo:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=portfolio
```

Inicia el proyecto en modo desarrollo:

```bash
npm run dev
```

## 👨‍💻 Autor

Proyecto desarrollado con ❤️ por **David Fidalgo Jiménez**.

## Administrador mediante el seeder

Configura las variables DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_USERNAME y DEFAULT_ADMIN_PASSWORD en el .env del backend. Configura también DB_HOST, DB_PORT, DB_NAME, DB_USERNAME, DB_PASSWORD y JWT_SECRET. Aplica las migraciones antes de crear la cuenta.

```powershell
npm.cmd run migration:run
npm.cmd run seed:admin
```

El comando compila el backend y crea una cuenta activa, verificada y con rol admin. Volver a ejecutarlo con el mismo correo y usuario conserva la cuenta. Un conflicto con otra cuenta detiene la operación. Accede a http://localhost:5173/login.
