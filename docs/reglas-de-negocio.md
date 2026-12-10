# Reglas de negocio de Task Rain

## Estado y vocabulario

Fuente central de reglas para producto, funcionalidades y arquitectura.

- Tarea: actividad capturada en la aplicación.
- Registro: creación de una tarea en la lluvia. No genera
  evaluación semanal ni penalizaciones por sí mismo.
- Objetivo: meta que orienta las tareas. Para incorporar una
  tarea a Hoy debe seleccionarse un objetivo en curso.
- Compromiso semanal: registro que vincula una tarea con un
  objetivo y una semana al confirmar su incorporación a Hoy.
- Cumplimiento semanal: proporción de compromisos completados
  antes del cierre respecto del total comprometido.
- Semana: período desde el lunes a las 00:00, incluido,
  hasta el lunes siguiente a las 00:00, excluido.
  La zona horaria inicial es America/Argentina/Buenos_Aires, según D11.
- Cierre semanal: proceso que conserva el resultado histórico,
  devuelve las incompletas a Importantes y retira de Hoy
  las tareas de la semana cerrada.
- Racha: mecanismo pendiente de redefinición.
  La propuesta semanal todavía no tiene condiciones aprobadas.
- Progreso de objetivo: proporción de tareas actualmente asociadas que están
  completadas. No equivale al resultado semanal; el logro automático se rige por D18.
- Rango personal: reconocimiento visual según el número de objetivos con
  estado achieved; independiente de la clasificación semanal.

Una tarea y su compromiso semanal no son el mismo registro.
Cada combinación tarea + semana puede existir una sola vez.

## R01 — Captura y filtrado

Estado: aceptado según D08.

- El usuario puede crear tareas en cualquier momento.
- Lluvia e Importantes sirven para capturar y priorizar.
- Crear, editar o mantener tareas en ese recorrido
  no genera evaluación semanal ni penalizaciones.
- La evaluación semanal comienza cuando una tarea se incorpora
  a Hoy, vinculada a un objetivo en curso.

Asociación actual aceptada según D10, implementada en la API y el frontend;
los compromisos semanales también están persistidos:

- Una tarea puede no tener objetivo o tener un único objetivo actual.
- Un objetivo puede agrupar muchas tareas.
- Se puede asignar el objetivo antes de incorporar la tarea a Hoy.
- Esa asignación por sí sola no crea un compromiso semanal.
- Cambiar la asociación actual no reasigna el objetivo de compromisos previos.
- El progreso visual del objetivo usa esa asociación actual y puede cambiar
  al agregar o reasignar tareas; no altera resultados semanales históricos.

## R02 — Días sin nuevas tareas

Estado: aceptado según D08.

- No incorporar tareas un día no genera una penalización diaria.
- Las pendientes de Hoy continúan disponibles durante
  los siguientes días de la misma semana.
- Cada tarea cuenta una sola vez en el total semanal.
- Los antiguos colores según días de registro ya no se aplican.
- Una semana cerrada sin compromisos se clasifica como negativa.

## R03 — Incorporación a Hoy y compromiso semanal

Estado: aceptado según D08.

- El recorrido es Lluvia → Importantes → Hoy.
- Lluvia e Importantes no generan evaluación semanal ni penalizaciones.
- Para incorporar una tarea a Hoy debe elegirse un objetivo
  en curso y confirmarse la acción.
- Sin objetivos en curso no se puede incorporar una tarea a Hoy.
- Cancelar antes de confirmar no genera un compromiso.
- El compromiso conserva el objetivo elegido al incorporarse.
- Cada combinación tarea + semana puede existir una sola vez.
- Las pendientes permanecen en Hoy durante los días siguientes
  de esa misma semana, sin generar compromisos adicionales.
- Completar el martes una tarea incorporada el lunes cuenta
  como cumplimiento de esa semana.
- Retirar una tarea no elimina su compromiso ni reduce
  el total utilizado para calcular el cumplimiento.
- Completar una tarea retirada dentro de la misma semana cumple su compromiso,
  sin necesidad de reincorporarla a Hoy (D12).
- Al cierre, las incompletas vuelven a Importantes.
- Solo ingresan en la semana siguiente si el usuario vuelve
  a pasarlas a Hoy.
- Completar después del cierre no modifica la semana cerrada.

## R04 — Cumplimiento semanal

Estado: aceptado cuando existe al menos un compromiso.

T = total de tareas distintas incorporadas a Hoy en esa semana.
C = tareas de ese conjunto completadas antes del cierre semanal.

Cumplimiento semanal = C / T × 100.

- Las tareas incompletas permanecen dentro de T.
- Retirar una tarea no elimina su compromiso ni reduce T.
- Arrastrar una pendiente entre días no aumenta T.
- No se promedian porcentajes diarios.
- No se aplica un descuento adicional por cada día pendiente.
- La actividad se guarda durante la semana.
- El resultado oficial se publica al cierre.
- Si T es cero, no se realiza la división.
- Si al cierre semanal T es cero, la semana se clasifica
  como negativa por falta de planificación.
- No se realiza la división C / T, porque T es cero.
- La ausencia de compromisos no elimina esa semana
  del historial estadístico.
- Esta evaluación ocurre al cierre, no durante la semana abierta.

Ejemplo: diez tareas comprometidas y ocho completadas
producen un cumplimiento semanal del 80%.

## R05 — Clasificación semanal

Estado: parcialmente definido.

- La clasificación oficial se determina al cierre semanal.
- Una semana sin compromisos es negativa por falta de planificación.
- Con compromisos, el porcentaje se calcula según R04.
- Los rangos y nombres de las clasificaciones están pendientes.
- El mínimo semanal de tareas también está pendiente.
- Los antiguos rangos diarios no se aplican automáticamente
  a la clasificación semanal.

## R06 — Racha

Estado: pendiente de redefinición.

- La antigua racha de días consecutivos queda sin efecto.
- Un día sin nuevas tareas no interrumpe una racha diaria,
  porque ese mecanismo ya no se utiliza.
- Se propone medir semanas consecutivas con resultado positivo.
- Antes de implementarla, deben aprobarse las condiciones
  de una semana positiva y el efecto de una semana negativa.
- No se otorgan premios ni se reinicia un contador
  usando reglas todavía pendientes.

## R07 — Cierre semanal e historial

Estado: aceptado; calendario e inicio del seguimiento definidos según D11.

- La semana comienza el lunes a las 00:00, incluido.
- Termina el lunes siguiente a las 00:00, excluido.
- Una acción realizada exactamente en el límite pertenece
  a la nueva semana.
- Los límites se calculan en America/Argentina/Buenos_Aires,
  configurada en el backend para esta primera versión.
- El seguimiento empieza al confirmar la primera incorporación a Hoy.
  No se generan semanas ni incumplimientos anteriores a ese momento.
- Si la primera incorporación ocurre con la semana ya iniciada, se registra
  desde ese instante hasta el lunes siguiente. El cumplimiento se calcula
  sobre los compromisos asumidos, sin inventar obligaciones por días previos.
- Desde entonces el seguimiento continúa aunque no se abra la aplicación.
  Las semanas posteriores sin compromisos se conservan como negativas.
- Los rangos de clasificación y las rachas siguen pendientes según P09.

Al cerrar:

1. Identificar los compromisos de la semana.
2. Calcular el resultado según R04 y R05.
3. Guardar el resultado y el detalle histórico.
4. Devolver las tareas incompletas a Importantes.
5. Retirar de Hoy las completadas, conservando su historial.
6. Dejar Hoy vacío para la nueva semana.

- Las pendientes no se incorporan automáticamente
  a los compromisos de la semana siguiente.
- Completar una tarea después no modifica la semana cerrada.
- El cierre debe funcionar aunque la aplicación esté apagada.
- Procesar nuevamente el mismo cierre no debe duplicar
  resultados ni retirar tareas incorporadas a la nueva semana.
- Las correcciones de resultados cerrados requieren
  una política específica, todavía pendiente.

## R08 — Estadísticas por período

- La actividad se registra durante la semana.
- El resultado oficial semanal se publica al cierre, según R04 y R07.
- Consultar actividad de un día no genera una evaluación diaria.
- No se utilizan días de registro para puntuar el cumplimiento.
- Los cálculos y cierres mensuales y anuales siguen pendientes.
- Debe definirse cómo agrupar semanas que atraviesan dos meses.
- El cumplimiento semanal y el logro del objetivo son medidas diferentes.
  Completar todas las tareas actualmente asociadas debe lograr el objetivo según D18.

## R09 — Objetivos, reconocimientos y resultados negativos

- Para incorporar una tarea a Hoy se requiere un objetivo en curso.
- El compromiso conserva el objetivo elegido al incorporarse.
- Las tareas incumplidas permanecen en el total semanal.
- Una semana cerrada sin compromisos es negativa.
- No se aplican penalizaciones por días sin nuevas tareas.
- No se descuentan puntos adicionales por cada tarea incumplida.
- Los rangos por objetivos logrados se describen abajo. Las condiciones de racha
  y otros reconocimientos siguen pendientes.
- No se otorgan premios automáticamente por completar tareas
  sin una regla de logro aprobada.

### Progreso de objetivos

Implementación visual actual, descrita en D16:

- Se cuentan las tareas cuya asociación actual corresponde al objetivo.
- Una tarea está completada cuando completedAt no es null.
- Progreso = tareas completadas / total de tareas asociadas × 100.
  La interfaz redondea hacia abajo al entero y muestra 0% cuando no hay tareas.
- Todas las tareas pesan lo mismo; el cálculo no mide dificultad ni esfuerzo.
- Agregar o reasignar tareas puede cambiar el porcentaje.
- Al completar una tarea, el backend aplica D18 al objetivo actualmente asociado.
  No hay reconciliación automática al listar ni al cambiar asociaciones.
- Para distinguir el bloque de tareas completadas se exige al menos una tarea
  y se comparan cantidades exactas, no el porcentaje redondeado.

### Logro automático del objetivo

Regla aprobada por el usuario el 9 de diciembre de 2026, registrada en D18;
implementada en el flujo de finalización de tareas el 10 de diciembre de 2026:

- Cada objetivo puede tener tantas tareas como el usuario necesite; no hay
  un máximo de producto definido.
- Debe tener al menos una tarea asociada para poder lograrse.
- El usuario confirma individualmente cada tarea terminada.
- Al terminar todas las tareas asociadas, el objetivo pasa automáticamente
  a achieved. No se pide confirmar el objetivo otra vez.
- Se comparan cantidades exactas: total mayor que cero y ninguna pendiente.
- No se verifica externamente la honestidad de las confirmaciones.
- El objetivo logrado cuenta para el rango sin duplicarse al repetir una petición.
- Esto no reescribe compromisos ni resultados de semanas anteriores.

### Rango personal

El encabezado cuenta exclusivamente objetivos con estado achieved, según D17.
Los límites del criterio actual evitan solapamientos:

| Objetivos logrados | Rango |
| --- | --- |
| 0 a 2 | Relajado |
| 3 a 5 | En movimiento |
| 6 o más | Determinante |

El progreso de tareas no incrementa por sí mismo este contador. Estos rangos
no determinan la clasificación semanal, una racha ni el criterio de éxito.
No existe un registro de entrega de premios ni una regla de corrección
de reconocimientos implementada.

## Decisiones pendientes y resueltas

### P01 — Semana sin compromisos

Resuelto: es negativa y permanece en el historial.
No se divide por cero. Falta definir su presentación numérica
y su efecto en agregaciones y rachas.

### P02 — Reabrir una tarea

Definir el efecto de reabrir antes del cierre semanal.
Después del cierre, no cambiar automáticamente el resultado histórico.

### P03 — Errores y eliminación

Definir correcciones y eliminación sin borrar compromisos históricos.
Establecer cómo autorizar y registrar correcciones de semanas cerradas.

### P04 — Agregación mensual y anual

La fórmula semanal está resuelta en R04.
Definir fórmulas mensuales y anuales, semanas entre meses
y tratamiento de semanas negativas sin compromisos.

### P05 — Calendario

Resuelto para la primera versión según D11 y R07: zona fija
America/Argentina/Buenos_Aires, inicio en la primera incorporación
confirmada a Hoy y primera semana parcial hasta el lunes siguiente.
El seguimiento continúa desde entonces, incluidas semanas sin actividad.
La configuración por usuario queda para la etapa multiusuario.

### P06 — Objetivos y reconocimientos

Resuelto para la presentación actual: porcentaje por tareas asociadas y tres
rangos por cantidad de objetivos logrados, según R09 y D16–D17.

Resuelto según D18: el usuario confirma tareas; el backend debe lograr el objetivo
automáticamente al completarlas todas, con al menos una. No requiere confirmación
adicional del objetivo. Implementado al completar tareas; Hoy actualiza el estado
compartido de objetivos después de la operación.

Pendiente: políticas para agregar, quitar o reasignar tareas de un objetivo ya
logrado; reapertura, archivo, correcciones y premios adicionales. También debe
definirse el tratamiento de objetivos existentes con todas sus tareas completas
y de asociaciones que cambien el conjunto de tareas. No se asume una política
de reapertura ni de modificación del historial por esta decisión.

### P07 — Captura de varias tareas

Definir la interacción de carga múltiple.
La captura no incorpora tareas automáticamente a Hoy.

### P08 — Importantes

Resuelto: forma parte del recorrido Lluvia → Importantes → Hoy.
Las incompletas vuelven a Importantes al cierre semanal.

### P09 — Clasificación y racha

Definir mínimo semanal, rangos de clasificación y condiciones de racha.
No trasladar automáticamente los antiguos umbrales diarios.
