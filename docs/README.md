# Documentación de Task Rain

## Propósito y estado

Estos documentos describen el producto, su implementación actual y el diseño pendiente.
Documentar una regla no significa que ya esté implementada o verificada.
La referencia son los requisitos y las decisiones confirmadas por el usuario.

## Orden de lectura

1. [Producto](producto.md): problema, propósito, alcance y validación.
2. [Reglas de negocio](reglas-de-negocio.md): definiciones, fórmulas y casos.
3. [Funcionalidades](funcionalidades.md): comportamiento y criterios de aceptación.
4. [Arquitectura](arquitectura.md): estructura actual y diseño técnico propuesto.
5. [Decisiones](decisiones.md): decisiones aceptadas y propuestas reemplazadas.
6. [Aprendizaje](aprendizaje.md): registro personal de lo aprendido.
7. [Pruebas de API](pruebas-api.md): preparación, ejecución y resultados documentados.

Las fórmulas y los umbrales se mantienen en reglas-de-negocio.md.
Los otros documentos los referencian para evitar versiones contradictorias.

## Estados

- Aceptado: comportamiento confirmado por el usuario.
- Propuesto: recomendación aún no aprobada.
- Pendiente: falta decidir una regla.
- Reemplazado: criterio anterior que ya no debe guiar la implementación.

Estos estados no equivalen a implementado o probado.
Cada funcionalidad tiene además una referencia a su estado de implementación.

## Cómo continuar

La integración de tareas, objetivos y Hoy con la API ya está implementada.
Inicio muestra progreso real de objetivos y el encabezado muestra el rango.
ObjectivesProvider comparte el estado de objetivos entre las vistas;
las tareas se consultan mediante useTasks al montar cada vista que lo utiliza.

Próximos pasos propuestos:

1. Verificar visualmente Inicio, la grilla de Objetivos y el rango,
   incluyendo carga, error, ausencia de datos y navegación.
2. Definir dónde consultar las tareas completadas y mejorar el control de importancia.
   Son necesidades señaladas por el usuario; todavía no se eligió su diseño.
3. D18 ya está implementada: tarea, compromiso compatible y objetivo se coordinan
   en una transacción y Hoy actualiza los objetivos compartidos. La suite cubre
   finalización parcial, última tarea y repetición. Falta una prueba específica de
   tareas distintas completadas simultáneamente para un mismo objetivo. Resolver
   las políticas restantes de P06 antes de ampliar ese comportamiento.
4. Completar D11: inicio del seguimiento y semanas posteriores vacías;
   después implementar el cierre semanal y sus resultados históricos.
5. Resolver las reglas faltantes antes de agregar clasificación semanal,
   rachas o agregaciones mensuales y anuales.
6. Evaluar la importación de datos del prototipo local si todavía se necesitan,
   preservando el origen y sin inventar compromisos históricos.
7. Verificar el uso diario y priorizar las siguientes mejoras con esa evidencia.

Este orden es una propuesta incremental. Las funciones existentes
del backend y sus pruebas están documentadas en pruebas-api.md.
Los cálculos mensuales y anuales siguen pendientes de definición.

## Uso de la documentación

Antes de desarrollar una función:

- Identificar la regla que implementa.
- Resolver sus decisiones pendientes.
- Escribir o ejecutar los casos de aceptación correspondientes.
- Actualizar su estado de implementación con evidencia.
- Registrar decisiones nuevas sin borrar el motivo de las anteriores.

La documentación no sustituye la revisión del código ni las pruebas.
Durante la mentoría, los cambios de lógica se trabajan paso a paso con el usuario;
la actualización de Markdown queda a cargo del asistente, según su preferencia.
