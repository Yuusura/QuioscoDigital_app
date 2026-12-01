# Guía de implementación — aDiario

Hoja de ruta para construir la aplicación web de noticias con **Node.js + Express**, **React** y **CSS puro**. No contiene código: usa las casillas para seguir el trabajo.

> **Estado inicial del proyecto:** ya existe `backend/` con Express y los directorios `controllers/`, `models/` y `routes/`. `frontend/` está vacío. Adapta esta guía a esos archivos; no hace falta volver a crear lo que ya existe.
>
> **Revisión de fuentes:** 30-11-2026. Las condiciones, endpoints, disponibilidad y precios de terceros pueden cambiar; vuelve a comprobarlos antes de publicar.

## Alcance recomendado para la primera versión

- Un agregador que muestra titulares recientes de periódicos y medios españoles autorizados.
- Filtro por medio y orden cronológico; paginación y estados de carga, error y vacío.
- Cuenta de usuario para guardar noticias para leer luego y marcar periódicos favoritos.
- Al abrir una noticia, dirigir al usuario a la página original del medio.
- Guardar solo la información necesaria para mostrar el listado y el marcador. No copiar el artículo completo.
- Actualización frecuente según el ritmo permitido por cada fuente. «En tiempo real» dependerá de cuándo publique y actualice sus datos cada medio o proveedor; RSS y sondeos periódicos no garantizan una actualización instantánea.

## 0. Decisiones previas

- [ ] Definir si la aplicación será solo para uso personal, un proyecto público sin ingresos o un producto comercial. Esto puede cambiar qué proveedor y licencia se pueden usar.
- [ ] Definir si habrá registro de usuarios desde el lanzamiento. Para sincronizar favoritos y lecturas entre dispositivos, usar cuentas y persistirlas en el servidor.
- [ ] Acotar la primera selección de medios. Empezar con uno o dos feeds autorizados y añadir cada medio tras validar su acceso y condiciones.
- [ ] Definir qué significará «actual» en la interfaz (por ejemplo, mostrar hora de publicación y hora de última actualización comprobada).
- [ ] Decidir qué campos se mostrarán: titular, nombre del medio, fecha, enlace, sección y, solo si está permitido, resumen o miniatura.
- [ ] Acordar con qué idioma, zona horaria y formato de fecha se presentarán los contenidos. Guardar fechas en UTC y mostrarlas en la zona del usuario.
- [ ] Registrar decisiones, permisos, límites de consulta, atribución exigida y contacto del medio/proveedor en una ficha por fuente.

## 1. Validar fuentes y permisos (bloqueante antes de publicar)

No hay que asumir que todos los periódicos españoles ofrecen una API pública de noticias ni que un endpoint visible permite reutilizar su contenido. Validar la integración de cada medio por separado. Preferir APIs o RSS oficiales; no depender de endpoints privados, scraping de páginas, ni mecanismos que eludan muros de pago o límites de acceso.

### Fuentes para investigar primero

| Fuente | Punto de partida oficial | Qué falta confirmar |
|---|---|---|
| EL PAÍS | [Página oficial de RSS](https://elpais.com/info/rss/) | Condiciones actuales para mostrar titulares fuera de un lector RSS, atribución, campos permitidos, frecuencia y límites. La página ofrece feeds por titulares y secciones. |
| RTVE | [Página oficial de RSS](https://www.rtve.es/rss/) | Condiciones aplicables al uso en una aplicación propia, atribución, campos permitidos y límites. La página ofrece canales de noticias por categorías. |
| EL MUNDO | [Canales RSS de Castellón al Día](https://castellonaldia.elmundo.es/servicios/canales-rss) | La página consultada corresponde a una edición regional, no confirma cobertura nacional. Revisar sus condiciones y pedir el canal/acuerdo adecuado para cada edición. |
| La Vanguardia | [Sitio oficial](https://www.lavanguardia.com/) | En esta revisión no se ha confirmado un feed general actual para el agregador. Contactar con el medio o verificar su documentación oficial antes de integrar. |
| elDiario.es | [Sitio oficial](https://www.eldiario.es/) | En esta revisión no se ha confirmado un feed general oficial. Contactar con el medio o verificar su documentación oficial antes de integrar. |

Esta lista es una base para investigar, no una autorización de reutilización. La presencia de RSS solo confirma que existe un canal; sus condiciones pueden limitar la republicación o el almacenamiento.

- [ ] Crear un inventario con medio, URL oficial del feed/API, términos de uso, permiso, atribución, campos admitidos, intervalo permitido, límite y fecha de revisión.
- [ ] Confirmar por escrito los derechos necesarios para mostrar en la web cualquier resumen, foto, logotipo o contenido que no esté expresamente permitido por los términos públicos.
- [ ] Elegir una API agregadora solo después de comprobar su cobertura real de medios españoles, licencia para producción, usos comerciales, atribución, cuota, retención y derechos sobre imágenes y extractos.
- [ ] No asumir que pagar a un agregador concede derechos sobre el artículo de cada periódico. La fuente original conserva sus derechos y sus propios términos pueden seguir aplicando.
- [ ] Revisar [News API: endpoints](https://newsapi.org/docs/endpoints) como opción de evaluación y sus [condiciones del plan](https://newsapi.org/pricing): la documentación consultada limita el plan Developer a desarrollo/pruebas y señala retraso de 24 horas en ese plan. No sirve por sí solo como plan gratuito de producción en tiempo real.
- [ ] Si la aplicación será pública o comercial, obtener revisión legal de licencias, derechos de autor, marcas, privacidad y términos de uso antes de su lanzamiento.

## 2. Arquitectura y flujo de datos

1. Un proceso backend consulta cada fuente oficial según su intervalo y sus condiciones.
2. Un adaptador por fuente convierte la respuesta RSS/API a un formato común, valida campos y elimina duplicados.
3. El backend guarda los metadatos permitidos y ofrece una API propia a React. Las claves de terceros solo viven en el backend.
4. React consulta el backend, filtra los medios favoritos y permite guardar/quitar noticias de «Leer más tarde».
5. El enlace de cada noticia abre el artículo original en el dominio del medio.

- [ ] Separar consulta de fuentes (tarea de backend) de las peticiones de los usuarios (API de Express). No hacer que cada navegador consulte directamente a cada periódico.
- [ ] Definir una cadencia de actualización por fuente y una política de actualización manual que no genere peticiones excesivas.
- [ ] Para el MVP, elegir entre actualizar la pantalla al refrescar/volver a la página y sondear el backend cada cierto intervalo. Añadir Server-Sent Events o WebSockets solo si una experiencia de directo lo requiere.
- [ ] Diseñar caché, reintentos con espera progresiva, tiempo de espera por petición, límite de concurrencia, control de cuota y tratamiento de caídas de cada fuente.
- [ ] Usar identificador del proveedor, GUID o URL canónica para evitar duplicados; guardar fecha de publicación y fecha de captura por separado.
- [ ] Respetar `ETag`, `Last-Modified`, `Retry-After`, límites publicados y condiciones de uso cuando la fuente los soporte.
- [ ] Mostrar cuándo se actualizó cada fuente y mantener la última respuesta válida si una consulta falla.

## 3. Estructura de carpetas propuesta

Conserva lo que ya hay en `backend/`; esta es una meta de organización, no una orden de mover archivos ahora. La carpeta `frontend/` puede inicializarse con Vite y React.

```text
aDiario_app/
├── backend/
│   ├── src/
│   │   ├── config/              # Configuración, base de datos y variables
│   │   ├── controllers/         # Manejo de peticiones HTTP
│   │   ├── middlewares/         # Sesión, errores, seguridad
│   │   ├── routes/              # Rutas agrupadas por recurso
│   │   ├── services/
│   │   │   └── news/
│   │   │       ├── adapters/    # Un adaptador por proveedor/medio
│   │   │       └── normalizers/ # Formato común y deduplicación
│   │   ├── jobs/                # Actualización programada de fuentes
│   │   ├── validators/          # Validación de parámetros y cuerpos
│   │   ├── utils/               # Funciones transversales
│   │   ├── app.js               # Configuración de Express
│   │   └── server.js            # Arranque del servidor
│   ├── prisma/                  # Esquema y migraciones de base de datos
│   ├── .env.example             # Nombres de variables, nunca secretos reales
│   ├── .gitignore
│   └── package.json
├── frontend/
│   ├── public/                  # Recursos estáticos
│   ├── src/
│   │   ├── assets/              # Imágenes propias e iconos
│   │   ├── components/          # Componentes reutilizables
│   │   ├── features/            # Noticias, favoritos, sesión, guardados
│   │   ├── hooks/               # Hooks de React
│   │   ├── pages/               # Portada, leer más tarde, favoritos, acceso
│   │   ├── services/            # Cliente HTTP hacia la API propia
│   │   ├── styles/              # CSS global y variables
│   │   ├── utils/               # Formato de fecha y helpers
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── .gitignore                   # Si se trabaja con Git en la raíz
└── README.md
```

- [ ] Mantener frontend y backend como paquetes npm separados para que cada uno tenga sus dependencias y scripts.
- [ ] Si se quiere centralizar comandos de desarrollo, añadir más adelante un `package.json` en la raíz con workspaces; no es obligatorio para empezar.
- [ ] Evitar guardar en Git `node_modules/`, archivos `.env`, claves de API, sesiones y salidas de compilación.

## 4. Paquetes y herramientas

Instalar solo lo que se use. Consultar la documentación vigente y usar la versión estable compatible con la versión LTS activa de Node.js; conservar el archivo de bloqueo de dependencias (`package-lock.json`).

### Backend

| Paquete/herramienta | Uso | Prioridad |
|---|---|---|
| `express` | Servidor y rutas HTTP. Ya está instalado en `backend/`. | Necesario |
| `rss-parser` | Leer y convertir feeds RSS/Atom autorizados. | Necesario si se usa RSS |
| `zod` | Validar entradas de API y configuración. | Recomendado |
| `dotenv` | Cargar configuración local desde variables de entorno. En producción, usar el gestor de secretos del proveedor. | Recomendado |
| `cors` | Permitir llamadas desde el origen del frontend configurado. No abrir todos los orígenes en producción. | Recomendado |
| `helmet` | Cabeceras de seguridad HTTP. | Recomendado |
| `express-rate-limit` | Limitar abusos y proteger rutas de acceso/consultas. | Recomendado |
| `prisma` y `@prisma/client` | Esquema, migraciones y acceso a PostgreSQL. | Recomendado |
| PostgreSQL | Guardar usuarios, noticias permitidas, lecturas y favoritos. Puede ser una instancia gestionada. | Recomendado |
| `node-cron` | Programar actualizaciones en una única instancia del MVP. | Opcional para feeds programados |
| `pino` y `pino-http` | Logs estructurados de peticiones y errores. | Recomendado |
| `argon2` | Hash de contraseñas si hay cuentas propias. | Solo con registro/contraseña |
| `express-session` y `connect-pg-simple` | Sesiones almacenadas en PostgreSQL para cuentas. Usar cookies `HttpOnly`, `Secure` y `SameSite` en producción. | Solo con cuentas |
| `sanitize-html` | Limpiar HTML si se decide mostrar descripciones que llegan con marcado. Preferir texto plano y no renderizar HTML externo. | Opcional |

En Node.js moderno ya existe `fetch`; para las peticiones HTTP a proveedores no es necesario añadir Axios salvo que el proyecto necesite una función concreta que lo justifique.

### Frontend

| Paquete/herramienta | Uso | Prioridad |
|---|---|---|
| `react`, `react-dom` | Interfaz. | Necesario |
| `vite` | Servidor de desarrollo y compilación del frontend. | Recomendado |
| `react-router-dom` | Navegación entre páginas. | Recomendado |
| `lucide-react` | Iconos opcionales; comprobar licencias de los recursos usados. | Opcional |
| CSS propio | Diseño, responsive, estados, temas y accesibilidad; no instalar Tailwind, Bootstrap ni una librería visual si se mantiene el requisito de CSS puro. | Necesario |

### Calidad del proyecto

- [ ] Añadir ESLint para detectar problemas de estilo y errores comunes.
- [ ] Añadir Prettier para mantener formato consistente.
- [ ] Definir convenciones de nombres, ramas y mensajes de cambios.
- [ ] Documentar instalación y arranque en el `README.md` raíz, sin incluir secretos.

## 5. Datos y persistencia

Modelo relacional sugerido para PostgreSQL:

| Entidad | Información principal |
|---|---|
| `User` | Identificador, correo, hash de contraseña si aplica, fecha de alta y estado. No guardar contraseñas en texto. |
| `Source` | Nombre, identificador estable, dominio, URL oficial, tipo de adaptador, estado, intervalo y datos de atribución/permiso. No exponer URLs internas de feeds ni claves si no corresponde. |
| `Article` | Fuente, identificador externo o URL canónica, titular, resumen permitido (opcional), URL original, fecha de publicación, fecha de captura y campos opcionales autorizados. |
| `SavedArticle` | Usuario, noticia, fecha de guardado y estado de lectura. Restricción única para evitar guardar la misma noticia dos veces por usuario. |
| `FavoriteSource` | Usuario, periódico y fecha de alta. Restricción única para no repetir favoritos. |

- [ ] Definir restricciones únicas e índices para URL/identificador de noticia, fecha de publicación, fuente, favoritos y lista de lectura.
- [ ] Guardar solo los campos que los términos de la fuente permitan almacenar y mostrar.
- [ ] Definir retención para noticias caducadas y comportamiento si la fuente borra o cambia una URL.
- [ ] Para «leer más tarde», conservar como mínimo el vínculo original y los datos permitidos necesarios para reconocerlo. No guardar cuerpos completos de artículos ni imágenes protegidas sin licencia.
- [ ] Decidir si una noticia deja de aparecer del feed al vencer la retención, pero permanece como marcador roto/archivado en la lista del usuario.
- [ ] Crear migraciones versionadas y una forma segura de respaldar y restaurar la base de datos.

## 6. API propia del backend

Usar prefijo versionado `/api/v1`, respuestas consistentes, paginación y errores claros. Esta lista es el contrato funcional inicial; los nombres concretos se pueden ajustar al implementar.

| Ruta/acción | Propósito |
|---|---|
| `GET /health` | Comprobar que el servicio está disponible, sin exponer secretos ni datos internos. |
| `GET /sources` | Listar medios activos para filtros. |
| `GET /articles` | Consultar noticias con paginación y filtros por fuente, fecha y búsqueda. |
| `GET /articles/saved` | Listar las noticias guardadas del usuario. |
| `POST /articles/:id/saved` y `DELETE /articles/:id/saved` | Guardar o quitar una noticia de «Leer más tarde». |
| `PATCH /articles/:id/saved` | Cambiar estado leído/no leído, si se incluye esta función. |
| `GET /sources/favorites` | Listar periódicos favoritos del usuario. |
| `PUT /sources/:id/favorite` y `DELETE /sources/:id/favorite` | Añadir/quitar un favorito. |
| Registro, inicio, consulta de sesión y cierre | Gestionar cuentas si se habilitan usuarios. |

- [ ] Definir parámetros permitidos, límites de página, ordenación y validación de datos.
- [ ] Exigir sesión para lecturas guardadas y favoritos; comprobar que cada usuario solo accede a sus propios datos.
- [ ] Evitar devolver HTML sin limpiar, claves de proveedores, trazas internas o datos privados.
- [ ] Documentar la API (por ejemplo con OpenAPI) cuando el contrato esté estable.

## 7. Interfaz React y CSS

- [ ] Definir navegación: **Noticias**, **Leer más tarde**, **Favoritos** y **Acceder/Perfil** si hay cuentas.
- [ ] Diseñar cabecera, filtros por periódico, lista de titulares y tarjetas con fuente, fecha, resumen autorizado y acción de guardar.
- [ ] Añadir controles accesibles para guardar/quitar, favorito/no favorito y leído/no leído; los iconos también deben tener texto accesible.
- [ ] Enlazar cada noticia con su URL original, indicar claramente el medio y abrir enlaces externos de forma segura.
- [ ] Implementar carga inicial, paginación o carga incremental, refresco, error recuperable, lista vacía y fuente temporalmente no disponible.
- [ ] Filtrar por favoritos sin perder el acceso a todos los periódicos.
- [ ] Hacer responsive para móvil, tableta y escritorio; verificar teclado, foco visible, contraste y etiquetas semánticas.
- [ ] Crear CSS con variables de color/espaciado y hojas por componente o funcionalidad. No insertar estilos en línea salvo casos puntuales justificados.
- [ ] No insertar directamente en el DOM texto/HTML recibido desde RSS/API. Tratarlo como dato externo y mostrarlo como texto seguro.
- [ ] Mostrar fecha de publicación y, cuando ayude, «actualizado hace…» sin prometer inmediatez que la fuente no ofrece.

## 8. Seguridad y privacidad

- [ ] Mantener claves de APIs y credenciales solo en el backend y en un gestor de secretos en producción; `.env.example` contendrá nombres de variables ficticias, nunca valores reales.
- [ ] Configurar CORS para los dominios previstos, HTTPS, cabeceras seguras, límites de petición, validación de entrada y respuestas de error sin detalles sensibles.
- [ ] Si hay cuentas, guardar contraseñas únicamente como hash fuerte, limitar intentos de acceso, usar cookies seguras y protección CSRF adecuada a la estrategia de sesión.
- [ ] Recoger la mínima información personal; documentar finalidad, base jurídica, conservación, derechos, contacto y proveedores que procesan datos antes del lanzamiento público.
- [ ] Definir eliminación de cuenta y de sus favoritos/lecturas, copias de seguridad y plazos de conservación.
- [ ] No registrar contraseñas, cookies, tokens ni contenido personal en logs.
- [ ] Revisar la [guía de privacidad desde el diseño de la AEPD](https://www.aepd.es/guias/guia-privacidad-desde-diseno.pdf) y sus [obligaciones para responsables](https://www.aepd.es/preguntas-frecuentes/2-tus-obligaciones-como-responsable-del-tratamiento/3-que-obligaciones-establece-el-rgpd-para-los-responsables/FAQ-0219-que-medidas-tengo-que-adoptar-para-cumplir-con-la-normativa).

## 9. Verificación antes del despliegue

Esta sección sirve como lista de trabajo para cuando empieces a implementar; no implica que haya que ejecutar pruebas ahora.

- [ ] Comprobar manualmente los casos principales: ver titulares, filtrar por fuente, guardar, quitar, marcar leído y usar favoritos.
- [ ] Preparar pruebas de adaptadores con respuestas RSS/API válidas, incompletas, malformadas, duplicadas y caídas.
- [ ] Preparar pruebas de rutas: validación, paginación, acceso sin sesión y aislamiento de datos entre usuarios.
- [ ] Preparar pruebas de interfaz para estados de carga/error/vacío, navegación con teclado y vista móvil.
- [ ] Verificar en entorno de desarrollo que las claves no aparecen en el bundle del frontend ni en repositorio, logs o respuestas.
- [ ] Comprobar que los titulares enlazan al artículo original y que toda atribución exigida aparece.
- [ ] Probar restauración de una copia de seguridad y migración de base de datos antes de almacenar datos reales.

## 10. Despliegue y operación

- [ ] Elegir alojamiento para frontend estático, servicio Node.js para backend y PostgreSQL gestionado. Confirmar que el proveedor permite las tareas programadas requeridas.
- [ ] Configurar dominios, HTTPS, variables de entorno, CORS de producción y límites de recursos.
- [ ] Aplicar migraciones de base de datos durante el despliegue con procedimiento de reversión documentado.
- [ ] Decidir cómo se ejecutará el recolector de noticias. Para varias instancias, separar el proceso de tareas programadas o usar un mecanismo de bloqueo/cola para evitar consultas duplicadas.
- [ ] Configurar logs, alertas de errores/cuotas, estado de cada fuente, frecuencia de actualización y copias de seguridad.
- [ ] Añadir páginas públicas de privacidad, condiciones, atribuciones y contacto, según corresponda.
- [ ] Revisar disponibilidad, licencias y cuotas de cada fuente de forma periódica; desactivar una fuente si cambia sus condiciones o deja de funcionar.

## 11. Orden de implementación recomendado

- [ ] **Fase 1 — Base:** documentar el alcance, validar fuentes y elegir base de datos.
- [ ] **Fase 2 — Esqueleto:** ordenar `backend/`, inicializar React/Vite en `frontend/` y preparar variables de entorno.
- [ ] **Fase 3 — Persistencia:** definir entidades, migraciones, índices y datos de fuentes.
- [ ] **Fase 4 — Primera fuente:** crear un adaptador autorizado, normalizar campos y comprobar deduplicación y errores.
- [ ] **Fase 5 — API de lectura:** publicar lista de fuentes y noticias con filtros/paginación.
- [ ] **Fase 6 — Interfaz de noticias:** portada, filtros, tarjetas, estados de carga/error y navegación al medio original.
- [ ] **Fase 7 — Personalización:** implementar sesión/cuenta, favoritos y «Leer más tarde».
- [ ] **Fase 8 — Actualización:** programar consulta, respetar límites y mostrar frescura por fuente.
- [ ] **Fase 9 — Seguridad y accesibilidad:** revisar sesiones, validaciones, privacidad, teclado, contraste y móvil.
- [ ] **Fase 10 — Preparación pública:** verificar derechos y términos, realizar pruebas, configurar monitoreo y publicar.

## Referencias técnicas

- [Documentación de Node.js](https://nodejs.org/docs/latest/api/) — usar una versión LTS activa.
- [Guía de Express](https://expressjs.com/en/guide/routing.html)
- [React: primeros pasos](https://react.dev/learn)
- [Vite: guía](https://vite.dev/guide/)
- [PostgreSQL: documentación](https://www.postgresql.org/docs/)
- [Prisma: documentación](https://www.prisma.io/docs/)
- [RSS Parser (npm)](https://www.npmjs.com/package/rss-parser)
- [node-cron](https://www.npmjs.com/package/node-cron)
- [Helmet](https://helmetjs.github.io/)
- [Zod](https://zod.dev/)
