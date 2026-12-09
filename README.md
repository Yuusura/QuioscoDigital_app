# El Quiosco Digital

Aplicación web para consultar en una sola portada noticias publicadas por varios periódicos españoles, personalizar la selección de medios y conservar noticias para leerlas más tarde. Cada persona puede crear una cuenta, iniciar sesión con correo y contraseña o con Google, gestionar su perfil y consultar su historial de lectura.
<img width="932" height="962" alt="image" src="https://github.com/user-attachments/assets/97fe0582-34c3-4338-ba30-006dd62d8931" />


## Aplicación en producción

El Quiosco Digital está desplegado en Vercel. Puedes acceder desde [quiosco-digital-frontend.vercel.app](https://quiosco-digital-frontend.vercel.app). Los cambios que llegan a `main` despliegan automáticamente el frontend y el backend.

## Qué permite hacer

- Consultar titulares y contenido disponible en feeds RSS de medios españoles.
  ![Vista detallada de una noticia](docs/readme-images/news-detail.png)


- Navegar por la portada general o abrir la selección de un periódico.
![alt text](docs/readme-images/image-1.png)


- Marcar medios como favoritos y filtrar la portada por las preferencias de la cuenta.
![alt text](docs/readme-images/image-2.png)


- Guardar artículos para volver a ellos después y registrar los artículos abiertos en el historial.
![alt text](docs/readme-images/image-3.png)


- Alternar entre tema claro y oscuro; la preferencia queda asociada a la cuenta.
  ![alt text](docs/readme-images/image-4.png)


- Crear cuenta, iniciar/cerrar sesión, recuperar contraseña y actualizar el perfil.
  ![alt text](docs/readme-images/image-7.png)
  ![alt text](docs/readme-images/image-6.png)
  ![alt text](docs/readme-images/image-5.png)
  ![alt text](docs/readme-images/image-8.png)

- Enviar sugerencias desde el perfil; se guardan en MongoDB junto con la cuenta y la fecha de envío.
![Sugerencias en el perfil](docs/readme-images/profile-suggestions.png)

- Usar la interfaz en dispositivos móviles, incluida la actualización de noticias mediante el gesto de arrastrar hacia abajo.
![alt text](docs/readme-images/image-9.png)
![alt text](docs/readme-images/image-10.png)
![alt text](docs/readme-images/image-11.png)
![alt text](docs/readme-images/image-12.png)


## Instalar en la pantalla de inicio del móvil

El Quiosco Digital se puede añadir a la pantalla de inicio y abrir como una aplicación. Abre [quiosco-digital-frontend.vercel.app](https://quiosco-digital-frontend.vercel.app) en el navegador del móvil y sigue los pasos correspondientes:

- **Android (Chrome):** abre el menú ⋮ del navegador y pulsa **Instalar aplicación** o **Añadir a pantalla de inicio**. Confirma la instalación si se solicita.
- **iPhone o iPad (Safari):** pulsa **Compartir** y selecciona **Añadir a pantalla de inicio**. Después, pulsa **Añadir**.

<p align="center">
  <img src="docs/readme-images/IMG_6013.jpg" alt="Paso 1: abrir el menú Compartir en Safari" width="32%">
  <img src="docs/readme-images/IMG_6014.jpg" alt="Paso 2: seleccionar Añadir a pantalla de inicio" width="32%">
  <img src="docs/readme-images/IMG_6016.jpg" alt="Paso 3: confirmar la instalación" width="32%">
</p>


Los nombres de las opciones pueden variar ligeramente según el navegador y su versión. Una vez instalada, encontrarás el icono de El Quiosco Digital en la pantalla de inicio y podrás abrirla en modo aplicación.

El proyecto reúne metadatos y contenido disponible en las fuentes; los enlaces permiten abrir la publicación original. No sustituye a los periódicos ni a sus sistemas de suscripción.

## Tecnologías

| Área | Tecnología |
| --- | --- |
| Interfaz | React 19, React Router 8 y Vite 8 |
| Estilos | SCSS con Sass |
| API | Node.js y Express 5 |
| Noticias | `rss-parser` y feeds RSS de cada medio |
| Usuarios y preferencias | Supabase (PostgreSQL) mediante `@supabase/supabase-js` en el backend |
| Noticias guardadas e historial | MongoDB Atlas mediante el driver oficial `mongodb` |
| Sesión y contraseñas | JWT en cookie, `bcryptjs` |
| Acceso Google | Passport y `passport-google-oauth20` |
| Recuperación por email | Nodemailer con un servidor SMTP configurable |
| Contenido HTML de noticias | DOMPurify en la interfaz para sanear el HTML antes de mostrarlo |

El frontend solo habla con la API Express. Las claves de Supabase, MongoDB, Google y SMTP se configuran en el backend y no deben exponerse en variables `VITE_*`.

## Estructura del repositorio

```text
backend/
  app.js                     Configuración de Express, middleware y montaje de rutas
  config/                    Clientes de Supabase y MongoDB
  controllers/               Validación HTTP y coordinación de peticiones
  google/                    Estrategia OAuth de Google
  middlewares/               Validación de sesión
  models/                    Acceso a documentos de MongoDB
  routes/                    Endpoints de autenticación, usuario y noticias
  services/                  Feeds RSS, contenido de noticias y correo
  sql/                       Esquema inicial de tablas de Supabase
  assets/                    Logos usados por los feeds
frontend/
  src/components/            Componentes visuales; cada componente mantiene su SCSS
  src/context/               Estado temporal de presentación sincronizado con la API
  src/hooks/                 Interacciones reutilizables de interfaz
  src/layouts/               Estructura compartida de las páginas autenticadas
  src/pages/                 Composición de vistas y rutas
  src/routes/                Definición de rutas
  src/services/              Cliente HTTP hacia Express
  src/styles/global.scss     Tokens y estilos globales de aplicación
```

La lógica de negocio, las validaciones y la persistencia pertenecen al backend. React conserva solo estado transitorio necesario para formularios, navegación e interacción; no usa `localStorage`, `sessionStorage` ni IndexedDB.

## Fuentes de noticias

El backend lee feeds RSS de:

- ABC: `https://www.abc.es/rss/2.0/portada/`
- El Diario: `https://www.eldiario.es/rss/`
- El Mundo: `https://www.elmundo.es/rss/googlenews/portada.xml`
- El País: feed de últimas noticias publicado por `feeds.elpais.com`
- La Vanguardia: `https://www.lavanguardia.com/rss/home.xml`
- 20 Minutos: `https://www.20minutos.es/rss/`

Los periódicos publican estos feeds RSS en formato XML. El backend analiza ese XML y convierte cada noticia en un objeto JSON con una estructura común (medio, fecha, título, extracto, contenido, URL e imagen). Así la aplicación puede manipular los datos de forma uniforme: filtrarlos por periódico favorito, ordenarlos por fecha, evitar duplicados, presentarlos en React y guardar los artículos que la persona quiera leer más tarde. Express aplica esas transformaciones antes de enviar el JSON al frontend.

## Persistencia y modelo de datos

### Supabase / PostgreSQL

Los scripts de `backend/sql/` crean estas tablas:

| Tabla | Campos principales | Uso |
| --- | --- | --- |
| `app_users` | `id` UUID, `email`, `username`, `password_hash`, `created_at` | Cuentas propias. Email y usuario son únicos; se guarda el hash de contraseña, nunca la contraseña en claro. |
| `password_reset_tokens` | `id`, `user_id`, `token_hash`, `expires_at`, `created_at` | Tokens de un solo uso para recuperar la contraseña. `user_id` referencia a `app_users` y se elimina en cascada. |
| `user_preferences` | `user_id`, `theme`, `updated_at` | Tema visual por usuario (`light` o `dark`). |
| `user_favorite_newspapers` | `user_id`, `newspaper_name`, `created_at` | Medios favoritos; la clave compuesta evita guardar el mismo medio dos veces por usuario. |

`user_preferences` y `user_favorite_newspapers` tienen claves de usuario en texto para admitir tanto los UUID propios como identificadores de perfiles Google. Las tablas tienen RLS habilitado; la API utiliza la clave de servicio exclusivamente en el servidor.
![alt text](docs/readme-images/image.png)


### MongoDB Atlas

La base configurada en `MONGODB_DB` contiene:

- `user_saved_news`: documentos con `userId`, `cardId`, `news` (copia del artículo mostrado) y `savedAt`. Un índice único `{ userId, cardId }` impide duplicados por usuario.
- `user_read_news`: documentos con `userId`, `cardId`, `source`, `title`, `url`, `date` y `readAt`. Hay un índice único `{ userId, cardId }` y otro `{ userId, readAt }` para consultar el historial en orden reciente.
- `user_suggestions`: sugerencias con `userId`, nombre de usuario, correo, proveedor de inicio de sesión, `title`, `description` y `createdAt`.

Las noticias provienen de feeds externos y no se guardan en una tabla central. La aplicación conserva en MongoDB la copia necesaria para la lista de lectura y los datos resumidos del historial.

![alt text](docs/readme-images/imageMongoSchema.png)

## API HTTP

Las rutas de autenticación están bajo `/auth`; los endpoints de usuario y noticias bajo `/api`. Salvo registro, login, recuperación de contraseña y OAuth, las rutas de `/api/me` requieren sesión válida.

| Método | Ruta | Función |
| --- | --- | --- |
| `POST` | `/auth/register` | Crear cuenta |
| `POST` | `/auth/login` | Iniciar sesión y emitir cookie |
| `POST` | `/auth/logout` | Cerrar sesión |
| `GET` | `/auth/google` | Comenzar autenticación Google |
| `POST` | `/auth/forgot-password` | Solicitar enlace de recuperación |
| `POST` | `/auth/reset-password` | Cambiar contraseña con token válido |
| `GET` | `/api/` | Consultar noticias de todos los medios |
| `GET` | `/api/:newspaperName` | Consultar un medio (`abc`, `el-pais`, etc.) |
| `GET` | `/api/me/state` | Cargar preferencias, favoritos y noticias guardadas |
| `GET`, `PUT` | `/api/me/theme` | Leer/actualizar tema |
| `POST` | `/api/me/favorites/toggle` | Añadir/quitar un medio favorito |
| `POST`, `DELETE` | `/api/me/saved-news` | Guardar/quitar una noticia |
| `POST` | `/api/me/read-news` | Registrar una noticia leída |
| `POST` | `/api/me/read-news/status` | Consultar el estado de lectura por identificadores |
| `GET` | `/api/me/read-news` | Consultar historial paginado, filtrable por medio y búsqueda |
| `POST` | `/api/me/suggestions` | Guardar una sugerencia del usuario autenticado en MongoDB |
| `GET`, `PUT` | `/api/me/profile` | Consultar/actualizar el perfil |
| `PUT` | `/api/me/profile/password` | Cambiar contraseña |

Los errores de negocio se validan en los controladores del backend y se devuelven con códigos HTTP y un objeto JSON con `error`.

## Configuración local

Requisitos: Node.js compatible con las versiones declaradas por las dependencias, npm, una instancia de Supabase y una instancia de MongoDB Atlas. Google OAuth y SMTP son necesarios para esas funciones concretas.

1. Copia `backend/.env.example` a `backend/.env` y completa las variables:
   - Supabase: `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `SUPABASE_JWKS_URL`.
   - MongoDB: `MONGODB_URI`, `MONGODB_DB`.
   - Aplicación: `FRONTEND_URL`, `BACKEND_PUBLIC_URL`, `PORT`, `JWT_SECRET`.
   - OAuth opcional: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`.
   - Email opcional: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`.
2. Ejecuta los scripts `backend/sql/app-users.sql`, `backend/sql/password-reset.sql` y `backend/sql/user-data.sql` en el editor SQL de Supabase.
3. Instala dependencias y arranca el backend:

   ```bash
   cd backend
   npm install
   npm run dev
   ```

4. En otra terminal, instala dependencias y arranca Vite:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

`VITE_BACKEND_URL` es opcional cuando Vite y Express se sirven en el mismo origen; en despliegues separados debe señalar la URL pública del backend. Configura los dominios permitidos para cookies/CORS y las URLs de callback en Google y en el proveedor de despliegue.

## Scripts disponibles

- Backend: `npm run dev`, `npm start`.
- Frontend: `npm run dev`, `npm run build`, `npm run preview`, `npm run lint`.

## Seguridad y privacidad

- Nunca publiques `.env` ni incluyas secretos en el frontend.
- La autenticación utiliza cookies con opciones `httpOnly`, `sameSite` y `secure` según el entorno.
- Las contraseñas se hashean con bcrypt; los tokens de recuperación se guardan como hash y caducan.
- Los endpoints privados verifican la identidad en el servidor. Los datos de entrada deben considerarse no confiables.
- El HTML recibido de los feeds se sanea antes de insertarse en el DOM.
- Las noticias guardadas se asocian al usuario autenticado y las claves de MongoDB incluyen `userId`.
