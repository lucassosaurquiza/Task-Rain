# Task Rain

Aplicación personal para avanzar hacia objetivos mediante tareas y compromisos
semanales. El proyecto también sirve para aprender backend, frontend y arquitectura
de forma incremental.

## Estado actual

- Frontend React conectado con la API y PostgreSQL.
- Tareas: captura, listado, importancia y asociación con un objetivo.
- Hoy: incorporación desde Tareas, consulta de pendientes, retiro y finalización.
- Objetivos: creación, listado completo y progreso por tareas asociadas.
- Inicio: hasta tres objetivos en foco y un bloque para aquellos con todas
  sus tareas completadas que aún conserven el estado in_progress (datos anteriores o asociaciones modificadas).
- Encabezado: rango según la cantidad de objetivos con estado `achieved`.

Completar la última tarea asociada logra automáticamente el objetivo, con al menos
una tarea y sin una segunda confirmación (D18). Desde Hoy se actualizan los objetivos
compartidos y el rango sin recargar la página.
Los cierres semanales, las rachas y la consulta de
resultados históricos cerrados siguen pendientes. Tampoco hay autenticación
ni separación de datos por usuario.

## Estructura

- `apps/web`: React, TypeScript, Vite y Tailwind.
- `apps/api`: Express, TypeScript y PostgreSQL mediante `pg`.
- `packages/shared`: espacio reservado; todavía no contiene código compartido.
- `docs`: reglas, funcionalidades, arquitectura y decisiones.

## Desarrollo local

Requisitos: Node.js 24, npm y PostgreSQL. Desde la raíz del repositorio:

```bash
npm ci
```

Preparar la base de desarrollo `task_rain` y el rol `task_rain_app`.
Aplicar las migraciones de `apps/api/db/migrations` en orden, de `001` a `010`.
En una base existente, aplicar solamente las pendientes.

Crear `apps/api/.env` con los datos de la conexión local:

```dotenv
PGHOST=localhost
PGPORT=5432
PGDATABASE=task_rain
PGUSER=task_rain_app
PGPASSWORD="REEMPLAZAR_LOCALMENTE"
```

El archivo es privado y está excluido de Git. No reemplazar una configuración
existente que ya funciona.

Iniciar la API y el frontend en dos terminales:

```bash
npm run dev:api
```

```bash
npm run dev:web
```

Abrir la dirección que indique Vite. En desarrollo, el frontend utiliza `/api`
y Vite reenvía esas solicitudes a `http://localhost:3000`, quitando el prefijo.
Ese proxy es de desarrollo; el despliegue necesita su propia configuración.

## Verificación

Comprobaciones que no requieren una base de datos:

```bash
npm run lint:web
node node_modules/typescript/bin/tsc -p apps/web/tsconfig.app.json --noEmit
node node_modules/typescript/bin/tsc -p apps/web/tsconfig.node.json --noEmit
npm run typecheck -w apps/api
npm run test:unit -w apps/api
```

La compilación del frontend se ejecuta con `npm run build:web`.
La suite completa de API utiliza una base exclusiva y modifica datos de prueba;
su preparación y ejecución están en [Pruebas de API](docs/pruebas-api.md).

## Documentación

Empezar por el [índice de documentación](docs/README.md).
El estado implementado se distingue de las reglas aprobadas y de las propuestas
todavía pendientes. Los cambios de código se trabajan paso a paso; la documentación
se mantiene alineada para facilitar el aprendizaje y retomar el proyecto.
