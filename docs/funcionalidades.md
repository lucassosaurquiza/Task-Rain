# Funcionalidades de Task Rain

## Estado

Especificación con estado de implementación por función. Los criterios de
aceptación describen el comportamiento esperado; no certifican una ejecución de pruebas.
Las reglas numéricas se definen en [reglas de negocio](reglas-de-negocio.md).
Los pendientes P01 a P09 bloquean solo las partes que dependen de ellos.

Referencia de la implementación actual:

- El frontend consume la API para crear y listar tareas, cambiar su importancia
  y asignar, cambiar o quitar su objetivo actual.
- La edición de títulos está disponible en la API; falta su interfaz.
- La creación y el listado de objetivos están integrados con el frontend.
  ObjectivesProvider comparte su estado entre las vistas y el encabezado.
- Hoy consulta los compromisos activos de la semana y permite completar tareas
  o retirar compromisos. La incorporación y reincorporación se realizan desde Tareas.
- Inicio muestra hasta tres objetivos en foco y separa los que tienen todas sus
  tareas completadas que aún sigan en progreso. La finalización de tareas aplica
  D18 en el backend; la vista no reconcilia datos anteriores. No muestra mocks.
- Objetivos muestra la grilla completa y permite crear nuevas metas.
- El progreso visual utiliza las tareas actualmente asociadas a cada objetivo.
- El rango del encabezado depende de los objetivos con estado achieved.
- Los cierres, resultados semanales oficiales e historial de semanas anteriores
  siguen pendientes. Los compromisos de la semana actual ya están persistidos.
- El alcance y las ejecuciones documentadas de las pruebas se consultan
  en [Pruebas de API](pruebas-api.md).

## F01 — Capturar tareas rápidamente

Estado del requisito: aceptado.
Implementación: captura desde Tareas integrada con POST /tasks y persistida
en PostgreSQL. La lista se carga mediante GET /tasks.

Como usuario quiero anotar tareas durante el día sin tener
que asignarles un objetivo ni comprometerme a realizarlas todavía.

### Comportamiento

- Recibir un título de texto y quitar espacios de sus extremos.
- Rechazar títulos vacíos, compuestos por espacios o de otro tipo.
- Crear un identificador y registrar el instante de creación.
- Incorporar la tarea a Lluvia sin crear un compromiso semanal.
- No crear evaluación semanal, rachas ni penalizaciones por la captura.
- Permitir títulos iguales: cada tarea tiene su propia identidad.
- Conservar la entrada e informar si falla el guardado en la interfaz.

La API actual crea una tarea por petición.
La captura múltiple depende de P07.
La protección contra reenvíos de la misma operación está pendiente:
repetir actualmente un POST válido puede crear otra tarea.

### Aceptación

- Enviar " Practicar SQL " guarda "Practicar SQL".
- Enviar un título vacío o numérico devuelve 400 en la API.
- Una creación válida devuelve 201 con id, title, isImportant en false y createdAt.
- La tarea creada aparece al consultar GET /tasks.
- Reiniciar el backend no elimina las tareas guardadas.
- Capturar cinco tareas no crea compromisos ni puntúa la semana.
- La interfaz no anuncia éxito si la escritura falla.

## F02 — Editar tareas

Estado del requisito: conservado del alcance anterior.
Implementación: edición de título mediante PATCH /tasks/:id disponible
y probada. Integración con la interfaz pendiente. La API persiste completedAt
en tareas y compromisos por separado; editar títulos conserva esas fechas.

- Permitir editar títulos de tareas pendientes o completadas.
- Validar título, guardar explícitamente y permitir cancelar.
- No cambiar identidad, creación ni compromisos por editar el título.
- Informar errores conservando la edición para reintentar.
- Editar un título no crea tareas ni compromisos nuevos,
  ni cambia por sí mismo el cumplimiento semanal.

### Aceptación

Cancelar conserva el título anterior; guardar persiste el nuevo.

### Importancia implementada

PATCH /tasks/:id/importance recibe isImportant como booleano.
Devuelve 200 con la tarea actualizada, 400 para ID o valor inválido
y 404 para una tarea inexistente. Conserva título, ID y fecha.
Marcar, desmarcar y repetir el mismo valor están probados.
Esta acción no incorpora la tarea a Hoy ni crea compromisos.

## F03 — Retirar o eliminar tareas

Estado: comportamiento histórico aceptado; mecanismo de eliminación pendiente P03.
Implementación: no existe eliminación general.

- Identificar la tarea y pedir confirmación de la acción.
- La eliminación ordinaria no debe borrar compromisos históricos.
- Quitar de Hoy no se trata como una eliminación del compromiso.
- Si falla la persistencia, informar y conservar el estado confirmado.
- Aclarar el efecto sobre la tarea y sobre las estadísticas.

### Aceptación

Eliminar o archivar una tarea comprometida no mejora el porcentaje
por reducir su denominador.
La estrategia concreta y las correcciones por error se verifican
después de resolver P03.

## F04 — Incorporar una tarea a Hoy

Estado del requisito: aceptado según R03.
Implementación: POST /tasks/:id/commitments integrado con la acción de
incorporación de Tareas. Hoy consulta los compromisos activos mediante la API.

El POST no requiere body: usa el objetivo actual de la tarea y la semana
calculada por el backend en America/Argentina/Buenos_Aires. Una incorporación
nueva exige importancia y objetivo in_progress. Devuelve 201 al crear,
200 al repetir, 400 ante UUID inválido, 404 si falta la tarea y 409 si no
cumple las condiciones. Repetir devuelve el compromiso original incluso
si luego cambia la importancia o el objetivo actual de la tarea.
Si estaba retirado, el mismo POST lo reactiva con withdrawnAt null y devuelve 200.
Las condiciones de incorporación se validan solo para compromisos nuevos.
Excepción D14: si la tarea está completada, devuelve el compromiso existente
sin reactivarlo; si no tiene uno en la semana actual, devuelve 409 sin crear nada.

GET /weekly-commitments/current permite consultar la semana actual sin body.
Devuelve 200 con un arreglo, vacío si no hay compromisos. Incluye taskTitle y
objectiveTitle leídos de sus registros actuales, conserva el objetivo asociado
al compromiso y ordena por addedAt e id ascendentes. Consultar no crea semanas
ni compromisos y no inicia el seguimiento. Hoy utiliza el filtro de activos;
el listado completo de la semana sigue disponible en la API.
Con active=true solo devuelve los no retirados y no completados; sin parámetro o con active=false
incluye todos. Rechaza valores inválidos o repetidos con 400.

- Seguir el recorrido Lluvia → Importantes → Hoy.
- Exigir un objetivo en curso y confirmar la incorporación.
- Cancelar antes de confirmar no crea compromisos.
- Conservar el objetivo elegido dentro del compromiso.
- Crear como máximo un compromiso por tarea y semana.
- Persistir la operación de forma coherente.

### Aceptación

- Sin objetivos en curso no se puede incorporar una tarea a Hoy.
- Confirmar una tarea distinta aumenta el total semanal en uno.
- Reincorporar la misma tarea en esa semana no duplica el total.
- Mantener tareas en Lluvia o Importantes no crea compromisos.
- Recargar conserva la planificación confirmada.

## F05 — Retirar tareas y cambiar de período

Estado del requisito: aceptado según R03 y R07.
Implementación: retiro y reincorporación de la semana actual disponibles y probados.
Hoy permite retirar; Tareas permite volver a incorporar mediante el mismo POST.
Consulta de semanas anteriores y cierre semanal pendientes.

PATCH /tasks/:id/commitments/current/withdraw no requiere body. Devuelve 200
con withdrawnAt y conserva la fecha al repetir. Responde 400 ante UUID inválido
y 404 si no existe el compromiso actual. No modifica la importancia de la tarea.
El retiro no borra registros; el listado semanal completo sigue incluyéndolos.
La reincorporación limpia withdrawnAt; no se registra cada ciclo como un evento.

- Retirar una tarea de Hoy conserva su compromiso y el denominador.
- Reincorporarla en la misma semana reutiliza ese compromiso.
- Las pendientes permanecen en Hoy al cambiar de día,
  sin duplicarse ni recibir una penalización diaria.
- Al cierre, las incompletas vuelven a Importantes.
- Las completadas salen de Hoy, conservando su historial.
- Las incompletas solo entran en la siguiente semana
  si el usuario vuelve a incorporarlas explícitamente.

### Aceptación

- Cinco compromisos, tres cumplidos y dos retirados producen
  un resultado oficial del 60% al cierre.
- Una pendiente del lunes sigue disponible el martes
  y cuenta una sola vez en esa semana.
- El cierre no modifica compromisos de la semana nueva.
- Repetir un cierre no duplica sus efectos.

## F06 — Completar y reabrir

Estado: completar aceptado; reapertura pendiente según P02.
Implementación: Hoy permite completar mediante PATCH /tasks/:id/complete;
la tarea y el compromiso compatible se actualizan en el backend. Reapertura pendiente.

El PATCH no requiere body. Devuelve 200 con completedAt, 400 ante UUID inválido
y 404 si la tarea no existe. Conserva la primera fecha al repetir, incluso con
solicitudes simultáneas. Actualiza tarea y compromiso compatible en una transacción.
Completar sin compromiso no crea semanas ni obligaciones nuevas. Las respuestas
de tareas y compromisos muestran completedAt; active=true excluye los cumplidos.

- Registrar el instante de finalización.
- Reflejar el cumplimiento del compromiso de la semana abierta.
- Repetir la finalización no duplica el cumplimiento.
- No alterar semanas cerradas por completar una tarea después.
- Completar sin compromiso no crea una obligación retroactiva.
- Completar una tarea retirada cumple el compromiso de esa misma semana,
  sin reincorporación previa, según D12.
- Resolver P02 antes de implementar reaperturas del historial.

### Aceptación

- Completar el martes una tarea incorporada el lunes
  cumple su compromiso si ambos días pertenecen a la misma semana.
- Veinte compromisos y dieciséis cumplidos producen 80% al cierre,
  sin asumir que ese porcentaje habilita una racha.
- Completar en otra semana no corrige un incumplimiento anterior.
- Las pruebas de reapertura quedan pendientes de P02.

## F07 — Consultar actividad y resultados por período

Estado: consulta aceptada; agregación mensual y anual pendiente.
Implementación parcial: Inicio muestra progreso de objetivos con datos de la API.
La consulta de resultados semanales cerrados y las agregaciones siguen pendientes.

### Inicio actual

- Selecciona hasta tres objetivos con estado in_progress que todavía no tienen
  todas sus tareas completadas. Ordena por porcentaje mostrado, cantidad de tareas
  y fecha de creación, en orden descendente.
- Los objetivos sin tareas pueden aparecer con 0%.
- Los objetivos en curso con al menos una tarea y todas completadas aparecen
  en el bloque "Tareas completadas". Puede contener datos anteriores o asociaciones
  modificadas: ese bloque no cambia estados. Completar una tarea sí aplica D18.
- La selección de ese bloque compara cantidades exactas, no un porcentaje redondeado.
- "Ver todos los objetivos" abre la grilla completa de Objetivos.
- Distingue carga, error y ausencia de objetivos; no sustituye errores por ceros.

### Consulta por período prevista

- Priorizar el resumen en Inicio.
- Permitir consultar actividad diaria sin asignarle una puntuación.
- Publicar el resultado oficial semanal únicamente al cierre.
- Distinguir actividad de una semana abierta de resultados cerrados.
- Mostrar el período consultado y las cantidades junto al porcentaje.
- Obtener los resultados históricos de la semana correspondiente,
  no de las tareas que actualmente aparecen en Hoy.
- Separar cumplimiento de compromisos y logro de objetivos.
- Distinguir semana vacía, período futuro, falta de historial y error.
- No presentar datos simulados como resultados personales.
- Resolver P04 antes de implementar agregaciones mensuales y anuales.
- Aplicar D11 para calendario, inicio y períodos parciales.

### Aceptación

- Una semana cerrada con ocho cumplidas de diez muestra 80%.
- Una semana cerrada sin compromisos se identifica como negativa,
  sin dividir por cero ni eliminarla del historial.
- La representación numérica de esa semana sigue pendiente según P01.
- Una semana abierta no se presenta como resultado oficial cerrado.
- Un día sin nuevas tareas no genera una penalización.
- Un error de lectura no se presenta como cero tareas.
- Consultar otra semana no modifica sus resultados.

## F08 — Clasificación semanal y rachas

Estado: semana vacía negativa aceptada; demás condiciones pendientes.
Implementación: pendiente.

- Aplicar las reglas de R05 y R06 cuando estén completas.
- No trasladar el antiguo umbral diario del 80% al modelo semanal.
- No exigir un mínimo de tareas que todavía no fue aprobado.
- No descontar puntos adicionales por cada día o tarea incumplida.
- No cortar una racha por un día sin nuevas tareas.
- La propuesta de racha semanal requiere definir qué es
  una semana positiva y cómo afectan los resultados negativos.
- Evitar duplicar reconocimientos o avances al repetir un cierre.

### Aceptación

- Cerrar una semana vacía produce una clasificación negativa.
- Tener compromisos permite calcular el porcentaje según R04,
  pero no determina por sí solo una clasificación positiva.
- No se otorgan premios ni se reinician contadores usando
  condiciones todavía pendientes.
- Los casos de racha y clasificación restante se definirán
  cuando se resuelvan P01 y P09, aplicando el calendario aprobado en D11.

## F09 — Gestionar objetivos

Estado: progreso visual definido y logro automático aprobado según D18.
El logro está implementado al completar tareas; las políticas restantes de P06 siguen pendientes.
Implementación: tabla objectives, GET /objectives y POST /objectives
integrados con el frontend. Creación, listado y progreso disponibles;
finalización automática al completar tareas disponible; edición y eliminación pendientes.

### Alcance actual de la API

- La creación exige title y successCriterion como textos no vacíos;
  elimina espacios de los extremos.
- period acepta weekly, monthly o yearly.
- PostgreSQL genera id, createdAt y el estado inicial in_progress.
- Una creación válida devuelve 201; una entrada inválida devuelve 400.
- GET /objectives devuelve 200 con una lista, vacía si no hay registros.
- POST guarda motivation y reward opcionales: recorta los extremos y
  convierte texto vacío, espacios, null o ausencia en null. Otros tipos dan 400.
- POST guarda targetDate opcional como DATE. Ausencia o null significan
  sin fecha. Un valor presente exige un día real YYYY-MM-DD entre 0001 y 9999;
  texto vacío, espacios, hora y otros tipos se rechazan con 400.
- Se permiten fechas pasadas. No se infiere una fecha a partir de period.
- El listado conserva la fecha como YYYY-MM-DD sin zona horaria.
- No hay edición ni eliminación de objetivos. Su estado cambia automáticamente
  mediante PATCH /tasks/:id/complete cuando se cumple D18.
- La asociación actual con tareas está persistida.
- La suite cubre creación mensual y listado, valores iniciales,
  recorte de espacios, campos opcionales, calendario y rechazos de entradas.

### Progreso y presentación actuales

- ObjectivesProvider mantiene los objetivos compartidos entre Header, Inicio,
  Tareas y Objetivos. Crear uno actualiza ese estado después de confirmar la API.
- Objetivos muestra todas las metas, su criterio de éxito, período y progreso.
- Progreso = tareas asociadas completadas / total de tareas asociadas × 100,
  redondeado hacia abajo. Sin tareas asociadas muestra 0%.
- Todas las tareas tienen el mismo peso; no se mide dificultad ni esfuerzo.
- La asociación utilizada es la actual, no el objetivo histórico del compromiso.
  Agregar o reasignar tareas puede cambiar el porcentaje.
- Completar la última tarea asociada cambia el objetivo a achieved en el backend.
  Desde Hoy se vuelve a consultar la colección compartida para actualizar el rango.

Modelo:

- Identificador, título, criterio de logro, período y estado.
- Período semanal, mensual o anual.
- Motivación, recompensa y fecha objetivo opcionales.
- Asociación opcional de una tarea antes de incorporarla a Hoy.
- Objetivo en curso obligatorio al confirmar un compromiso semanal.

### Aceptación prevista

- Sin objetivos en curso, se permite capturar y priorizar tareas,
  pero no incorporarlas a Hoy.
- Cada compromiso conserva el objetivo elegido al crearlo.
- Sin tareas asociadas el objetivo no puede lograrse.
- El usuario puede asociar tantas tareas como necesite; no hay un máximo de producto definido.
- Completar una tarea manteniendo otras pendientes conserva in_progress.
- Completar la última tarea pendiente debe pasar automáticamente a achieved,
  sin un segundo botón de confirmación, según D18.
- El backend comprueba cantidades exactas dentro de la transacción; no recibe
  un porcentaje del navegador como prueba del logro.
- Repetir la finalización no debe duplicar objetivos logrados ni avances de rango.

P06 conserva pendientes las modificaciones posteriores al logro, reapertura,
archivo y el tratamiento de asociaciones cambiantes e historial existente.

## F10 — Reconocer logros

Estado: rangos por objetivos logrados y logro automático definidos.
La automatización al completar tareas está implementada; correcciones pendientes según P06.
Implementación parcial: el encabezado calcula el rango a partir de objetivos
con estado achieved y muestra el avance hasta el siguiente rango.

| Objetivos logrados | Rango |
| --- | --- |
| 0 a 2 | Relajado |
| 3 a 5 | En movimiento |
| 6 o más | Determinante |

Cada rango tiene un logo SVG con animación CSS. Se contempla la preferencia
de movimiento reducido. El rango no es la clasificación semanal de F08.
Completar la última tarea asociada aplica D18. Desde Hoy se actualiza el contador
sin recargar la página; el nombre del rango cambia al alcanzar 3 o 6 objetivos logrados.

Alcance pendiente:

- Definir la presentación de tareas completadas y mejorar el control de importancia
  señalado por el usuario; no hay un diseño aprobado todavía.
- Definir si también se reconocen hitos de constancia.
- Conservar qué reconocimiento se entregó y por qué.
- Evitar entregas duplicadas por recarga o repetición de una acción.
- Definir el efecto de correcciones sobre reconocimientos previos.

Además de estos tres rangos, no se consideran aprobados monedas, vidas
ni otros premios. No existe un historial de entrega de reconocimientos.
Los casos de aceptación dependen de P02, P03 y P06.

## F11 — Persistencia y recuperación

Estado: persistencia integrada; importación del prototipo y recuperación pendientes.
Implementación: las vistas activas utilizan la API con PostgreSQL y estado
en memoria de React. El código del prototipo con localStorage permanece,
pero no se utiliza en ese flujo ni se importan sus datos automáticamente.

- Persistir tareas y compromisos necesarios para el historial semanal.
- Detectar errores de lectura, escritura y datos incompatibles.
- No confundir almacenamiento vacío con datos corruptos.
- No reemplazar datos fallidos automáticamente con mocks.
- Mantener PostgreSQL como fuente de datos del flujo conectado.
- Si se decide importar datos antiguos, respaldarlos y validarlos antes de migrarlos.
- Evitar duplicados al repetir una importación.
- No inventar compromisos históricos a partir de fechas de creación.
- Mantener coherencia entre acciones y efectos sobre el historial.

### Aceptación

- Reiniciar el backend conserva las tareas guardadas en PostgreSQL.
- Un error no se anuncia como una operación guardada correctamente.
- Una operación fallida no deja tarea y compromiso contradictorios.
- Una migración fallida conserva el origen recuperable.
- La falta de historial previo no se interpreta como incumplimiento.
- Las pruebas de integración utilizan task_rain_test, no task_rain.
