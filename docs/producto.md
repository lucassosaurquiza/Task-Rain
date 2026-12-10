# Task Rain

## Estado

Visión actual basada en los requisitos confirmados por el usuario y en la
implementación revisada en el árbol de trabajo. Las reglas incompletas se
identifican en [reglas de negocio](reglas-de-negocio.md), sin tratarlas como
aprobadas.

Las decisiones de implementación visual no reemplazan las reglas semanales
aceptadas ni resuelven por sí solas cuándo un objetivo se considera logrado.

## Problema y origen

El usuario registraba su día a día en Notion, con información separada por
meses. Con el tiempo dejó de sostener ese registro.

Task Rain nace para simplificar la organización diaria, facilitar el regreso
después de una interrupción y hacer visible el cumplimiento. El primer usuario
será su creador; después se evaluará su utilidad para otras personas.

## Propósito

Simplificar, motivar e incentivar la realización de objetivos mediante captura
rápida de tareas, planificación semanal, estadísticas visibles, rachas y
reconocimientos.

La motivación es una hipótesis que debe verificarse durante el uso. Una
clasificación negativa no debe confundirse con una medición del valor personal,
del esfuerzo ni de toda la actividad fuera de la app.

## Requisitos confirmados

- Capturar tareas con poca fricción durante el día.
- Seguir el recorrido Lluvia → Importantes → Hoy.
- No generar evaluación semanal ni penalizaciones por capturar o mantener tareas
  en Lluvia o Importantes. El progreso actual de objetivos se calcula por separado.
- Exigir un objetivo en curso al confirmar la incorporación a Hoy.
- Mantener las pendientes entre días de la misma semana.
- Contar cada tarea una sola vez dentro de la semana.
- Conservar el compromiso aunque la tarea se retire de Hoy.
- Publicar el resultado oficial al cierre semanal.
- Considerar negativa una semana cerrada sin compromisos.
- Conservar el historial y devolver las incompletas a Importantes.
- Permitir objetivos semanales, mensuales y anuales.

No se exige trabajar todos los días. El porcentaje semanal mide cumplimiento
de compromisos, no dificultad ni esfuerzo equivalente entre tareas. La fórmula
y el tratamiento de semanas vacías están en R04 y R05.

La consulta de actividad diaria no implica una puntuación diaria. Las
estadísticas mensuales y anuales requieren definir su agregación. Los tres rangos
por objetivos logrados ya tienen umbrales; las rachas y otros reconocimientos
siguen pendientes de definición.

## Estado funcional revisado

El frontend React consume la API Express mediante rutas `/api` durante el
desarrollo local. Las vistas activas ya no dependen de `localStorage` para
tareas, objetivos ni compromisos semanales.

La implementación actual permite:

- Crear y listar tareas persistidas en PostgreSQL.
- Marcar o desmarcar una tarea como importante.
- Asignar o quitar el objetivo actual de una tarea.
- Crear y listar objetivos con título, período y criterio de éxito obligatorios;
  motivación, recompensa y fecha objetivo son opcionales.
- Incorporar a Hoy una tarea importante que tenga un objetivo en curso.
- Listar los compromisos activos de la semana, retirarlos de Hoy y completar
  sus tareas.
- Mantener un estado compartido de objetivos en el frontend para el encabezado
  y las vistas que los consumen.

Los objetivos funcionan como motor del recorrido: organizan tareas, son
obligatorios para asumir un compromiso en Hoy y estructuran el Inicio. Sin un
objetivo en curso se puede capturar y priorizar, pero no incorporar una tarea a
Hoy.

El Inicio presenta hasta tres objetivos en foco. Solo considera objetivos con
estado `in_progress`, excluye los que ya tienen todas sus tareas actuales
completadas y los ordena por porcentaje de avance, cantidad de tareas y
fecha de creación descendente. Los objetivos sin tareas pueden aparecer con 0%.
Los objetivos en curso con al menos una tarea y todas completadas aparecen
en una sección separada, **Tareas completadas**, con una aclaración explícita:
su estado sigue en progreso. Este bloque puede contener datos anteriores o
asociaciones modificadas; no reconcilia esos casos.

La pantalla Objetivos conserva la lista completa. El progreso visual de cada
objetivo se calcula con las tareas cuya asociación actual apunta a ese objetivo:

`floor(tareas completadas / tareas asociadas × 100)`

Un objetivo sin tareas muestra 0%. Este cálculo es una lectura operativa del
trabajo actual; no utiliza compromisos históricos y no determina por sí mismo
el estado `achieved`.

El Header muestra un rango personal basado únicamente en la cantidad de
objetivos con estado `achieved`:

- 0 a 2: Relajado.
- 3 a 5: En movimiento.
- 6 o más: Determinante.

Este rango personal no es la clasificación semanal de R05. Completar todas las
tareas de un objetivo no aumenta el rango mientras el objetivo continúe en
`in_progress`.

La API logra automáticamente el objetivo al completar la última tarea asociada.
No existe un botón adicional para confirmar el objetivo. Siguen pendientes el cierre
semanal, la publicación de resultados cerrados, las agregaciones mensual y anual y las rachas.

## Experiencia actual

Cuatro vistas principales:

- Inicio: consulta de objetivos en foco y objetivos cuyas tareas actuales están
  completas pero cuyo estado todavía sea in_progress.
- Tareas: captura, marcado de importancia, asociación con objetivos e
  incorporación a Hoy.
- Objetivos: creación y seguimiento de todas las metas y su progreso actual.
- Hoy: compromisos activos de la semana, con acciones para completar o retirar.

Importantes forma parte del recorrido aprobado. Sin objetivos en curso, se
permite capturar y priorizar, pero no incorporar tareas a Hoy.

## Alcance funcional del producto

El núcleo previsto incluye tareas, objetivos, compromisos semanales,
persistencia, cierre semanal e historial de cumplimiento.

Se construye por etapas. La integración actual entre frontend y API hace
utilizable una parte del recorrido, pero no valida por sí sola toda la propuesta
ni completa el ciclo semanal. Las rachas, la clasificación semanal y las
recompensas se implementarán cuando sus reglas estén aprobadas. No se asumen
monedas, niveles ni insignias adicionales.

## Regla de logro aprobada

El usuario define las tareas necesarias para su objetivo y confirma cada tarea
cuando la termina. Un objetivo puede tener tantas tareas como necesite, sin un
máximo de producto definido. No puede lograrse sin tareas.

Al completar todas sus tareas asociadas, el objetivo debe pasar automáticamente
a achieved. No se pide una segunda confirmación ni se verifica externamente
la honestidad del usuario. Esta regla, registrada en D18, está implementada
en la finalización de tareas. Desde Hoy se actualizan los objetivos compartidos
y el rango sin recargar la página. No se ejecuta una reconciliación de datos anteriores.

## Próxima entrega funcional

La prioridad sigue siendo el uso personal para validar el flujo. El frontend y
la API ya están conectados en el entorno local y PostgreSQL conserva los datos
actuales de tareas, objetivos, semanas y compromisos.

Los siguientes vacíos relevantes son:

- Definir una vista para consultar tareas completadas y mejorar el control de
  importancia. Son necesidades señaladas por el usuario; el diseño está pendiente.
- Completar el cierre semanal idempotente y el historial de resultados.
- Definir la presentación de semanas vacías y las agregaciones posteriores.
- Revisar qué ocurre con el progreso si una tarea cambia de objetivo, se reabre
  o se modifica después del logro.

La autenticación y autorización son necesarias antes de ofrecer acceso
multiusuario. El uso sin conexión queda por definir.

Fuera del trabajo inmediato:

- Suscripciones y cobros.
- Colaboración entre usuarios.
- Integraciones con Notion o calendarios.
- Finanzas personales y diario.
- Inteligencia artificial.
- Notificaciones automáticas.

## Validación propuesta

Utilizar la versión funcional durante dos semanas y revisar:

- Si registrar y planificar lleva poco esfuerzo.
- Si los objetivos en foco ayudan a elegir qué hacer.
- Si resulta claro que completar la última tarea logra automáticamente el objetivo.
- Si el rango del Header motiva sin desplazar el criterio de éxito del objetivo.
- Si las estadísticas ayudan a elegir qué hacer.
- Si los resultados semanales incentivan a volver o generan abandono, cuando el
  cierre esté implementado.
- Evaluar las rachas cuando sus reglas estén definidas e implementadas.
- Si aparecen incentivos para reducir artificialmente los compromisos.
- Si la relación entre tareas y objetivos resulta comprensible.
- Qué dificultades hay al corregir errores o cambiar de día.

Como referencias iniciales, no como reglas de puntuación:

- Poder registrar el plan diario en unos cinco minutos.
- Identificar decisiones concretas ayudadas por la herramienta.
- Registrar las dificultades al retomar después de una interrupción.

Dos semanas permiten probar el cambio de semana, pero no validan por sí solas
el seguimiento mensual: se requieren escenarios de prueba y un período de uso
posterior más largo.

Que le sirva al creador no demuestra demanda comercial. Antes de ofrecer una
suscripción habrá que validar con otros usuarios.
