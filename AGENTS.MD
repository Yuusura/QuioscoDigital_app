Agents.md
1. Arquitectura general del proyecto

El proyecto está desarrollado utilizando las siguientes tecnologías:

Frontend: React.
Backend: Node.js con Express.
Estilos: SCSS.

Todos los agentes que trabajen en este repositorio deben respetar la separación de responsabilidades entre frontend y backend.

La arquitectura debe mantenerse organizada, modular y escalable.

2. Reglas obligatorias del frontend (React)
2.1. Organización de componentes
Cada componente debe tener su propia carpeta cuando su complejidad lo justifique.
Los componentes deben ser reutilizables siempre que sea posible.
Evitar componentes excesivamente grandes o con demasiadas responsabilidades.
Separar la lógica de presentación de la lógica de negocio.
Mantener una estructura de archivos clara y consistente.
2.2. Estilos SCSS

Todos los estilos deben desarrollarse exclusivamente con SCSS.

Reglas obligatorias:

Cada componente debe tener su propio archivo SCSS.
Los estilos deben estar asociados al componente correspondiente.
No se permite añadir estilos en los archivos de las páginas de React.
No se permite utilizar estilos globales para resolver problemas específicos de componentes.
Evitar CSS inline mediante la propiedad style de React.
No utilizar librerías de estilos adicionales sin autorización previa.
Los nombres de clases deben ser descriptivos y seguir una convención consistente.
Evitar duplicar estilos entre componentes.

Ejemplo de estructura:

text
components/
  Button/
    Button.jsx
    Button.scss
  Header/
    Header.jsx
    Header.scss

pages/
  Home/
    Home.jsx


Los estilos de Home deben estar encapsulados en los componentes que forman la página. No se debe crear un archivo Home.scss para introducir estilos de página.

2.3. Almacenamiento en el navegador

Está completamente prohibido utilizar localStorage.

Tampoco se permite utilizar sessionStorage, IndexedDB o mecanismos alternativos de persistencia en el navegador sin autorización expresa.

No almacenar información de aplicación de forma persistente en el cliente.

Si es necesario conservar información entre peticiones o sesiones, deberá gestionarse desde el backend mediante los mecanismos de persistencia correspondientes.

2.4. Responsabilidades del frontend

El frontend debe centrarse principalmente en:

Renderizar la interfaz de usuario.
Gestionar las interacciones del usuario.
Mostrar estados de carga.
Mostrar errores y respuestas del servidor.
Realizar peticiones HTTP al backend.
Gestionar el estado estrictamente necesario para la presentación.

El frontend no debe implementar reglas de negocio ni lógica de dominio.

3. Reglas obligatorias del backend (Express)
3.1. Centralización de la lógica

Toda la lógica de negocio debe desarrollarse en el backend.

El backend es la única fuente de verdad de las reglas de negocio de la aplicación.

Esto incluye:

Validaciones de negocio.
Cálculos.
Transformaciones de datos de dominio.
Permisos y autorizaciones.
Reglas de acceso.
Procesamiento de información.
Operaciones sobre la base de datos.
Gestión de estados del negocio.

El frontend no debe replicar estas reglas.

3.2. Organización del backend

Mantener una arquitectura modular y separar responsabilidades.

Estructura orientativa:

text
backend/
  src/
    routes/
    controllers/
    services/
    middleware/
    models/
    utils/
    config/
    app.js
    server.js


Responsabilidades:

Routes: Definición de endpoints.
Controllers: Recepción y gestión de peticiones HTTP.
Services: Implementación de la lógica de negocio.
Middleware: Autenticación, autorización y procesamiento de peticiones.
Models: Modelos y acceso a datos.
Utils: Funciones auxiliares reutilizables.
Config: Configuración del servidor y servicios externos.
3.3. Comunicación frontend-backend
Toda operación que requiera lógica de negocio debe realizarse mediante una petición al backend.
El frontend nunca debe acceder directamente a la base de datos.
Los endpoints deben tener responsabilidades claras.
Las respuestas HTTP deben mantener una estructura consistente.
Gestionar correctamente los códigos de estado HTTP.
Validar y sanitizar los datos recibidos en el servidor.
No confiar en los datos enviados por el cliente.
4. Seguridad
Nunca exponer credenciales o secretos en el frontend.
Las variables de entorno deben gestionarse en el backend.
No incluir claves privadas en el repositorio.
Validar todas las entradas recibidas desde el cliente.
Comprobar los permisos en el servidor.
No confiar en las validaciones realizadas exclusivamente en React.
Proteger los endpoints frente a accesos no autorizados.
5. Gestión del estado
El estado del frontend debe limitarse a las necesidades de presentación e interacción.
Los datos de negocio deben obtenerse del backend.
No utilizar localStorage ni sessionStorage para persistir información.
No duplicar en React información que pueda obtenerse del servidor.
La persistencia de datos debe gestionarse exclusivamente desde el backend.
6. Calidad del código

Todos los agentes deben cumplir las siguientes normas:

Escribir código limpio, legible y mantenible.
Evitar duplicación de código.
Priorizar funciones y componentes pequeños.
Utilizar nombres descriptivos para variables, funciones y componentes.
Evitar soluciones improvisadas o complejas cuando exista una alternativa sencilla.
No introducir dependencias nuevas sin necesidad.
Respetar las convenciones existentes en el proyecto.
No modificar funcionalidades ajenas a la tarea solicitada.
No eliminar código existente sin comprobar previamente su utilidad.
7. Reglas de actuación para los agentes de IA

Antes de realizar cualquier modificación:

Analizar la estructura actual del proyecto.
Identificar los componentes y servicios afectados.
Comprobar cómo está implementada actualmente la funcionalidad.
Respetar las convenciones existentes.
Evitar modificar archivos que no estén relacionados con la tarea.

Al implementar una funcionalidad:

Colocar los estilos SCSS dentro del componente correspondiente.
Mantener las páginas de React libres de estilos propios.
Implementar toda la lógica de negocio en Express.
Utilizar el backend para validar, procesar y persistir información.
Mantener el frontend como una capa de presentación e interacción.
No introducir almacenamiento persistente en el navegador.

Antes de finalizar:

Comprobar que no se ha introducido localStorage ni sessionStorage.
Comprobar que no se ha añadido lógica de negocio al frontend.
Comprobar que los estilos están ubicados correctamente.
Comprobar que no se han generado estilos propios de páginas React.
Verificar que la implementación no rompe funcionalidades existentes.
8. Prioridad de estas reglas

Estas normas son obligatorias para todos los agentes que trabajen en el proyecto.

En caso de conflicto entre una solución rápida y estas reglas arquitectónicas, siempre deben prevalecer estas reglas.

No cambiar decisiones arquitectónicas, tecnologías o convenciones del proyecto sin autorización expresa del equipo de desarrollo.