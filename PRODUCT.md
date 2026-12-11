# Ruma · producto

## Para qué sirve

Una cartera digital de tickets, regalos, devoluciones y deseos. Resuelve tres problemas: tener el justificante localizado, saber qué puedes gestionar todavía y recordar lo que está pendiente.

Ejemplo: compras tres prendas en un mismo ticket; una es para regalar y otra quieres devolverla. Ruma gestiona cada artículo por separado y conserva su relación con el ticket original.

## Funciones

- **Guardar tickets.** Fotografiarlos o subir una imagen o PDF, indicando tienda, fecha y artículos.
- **Controlar plazos.** Registrar la fecha límite y las condiciones de devolución, con avisos configurables.
- **Organizar regalos.** Asociar un artículo a una persona y guardar el ticket regalo emitido por la tienda.
- **Compartir el ticket regalo.** Mediante un enlace revocable, sin dar acceso al resto de tus compras.
- **Seguir una devolución.** Pendiente de entregar → entregada → reembolso pendiente → completada, adjuntando su justificante.
- **Lista de deseos.** Guardar productos que te interesan (enlace a su página y, opcionalmente, una captura) y recibir avisos cuando cambian: rebaja, fuera de stock o vuelve a estar disponible.

La pantalla inicial muestra **Próximos vencimientos**, **Devoluciones pendientes**, **Regalos** y **Novedades en tus deseos**, para que sea útil nada más abrirla.

## Reglas del dominio

- **Todo plazo y toda condición tienen un origen confirmado:** impreso en el ticket, política del comercio o introducido a mano. La app no supone plazos.
- En compras presenciales, la devolución por cambio de opinión depende, en general, de las condiciones que ofrezca el establecimiento (información del Ministerio de Consumo). Por eso el origen de cada condición se guarda y se muestra.
- Un artículo pertenece a un único ticket. Las devoluciones son por artículo y pueden ser parciales.
- Un enlace compartido da acceso a un único documento (el ticket regalo), puede caducar y se puede revocar.
- **Vigilancia de deseos:** necesita el enlace a la página del producto; una captura sola sirve para identificarlo, no para vigilarlo. Se leerán preferentemente los datos estructurados que publique la tienda (precio y disponibilidad), con una frecuencia moderada y respetando sus condiciones de uso. Si una tienda no permite leerlos, el deseo queda sin vigilancia y se indica.
- Los datos extraídos automáticamente (OCR, lectura de la web) siempre se pueden revisar y corregir antes de darlos por buenos.

## Modelo de datos (borrador)

| Entidad | Campos principales | Relación |
| --- | --- | --- |
| Ticket | tienda, fecha, total, documento | tiene artículos |
| Artículo | descripción, precio, cantidad, destino (propio / regalo / devolver) | pertenece a un ticket |
| Plazo | tipo (devolución, cambio, garantía), fecha límite, condiciones, origen | de un ticket o artículo |
| Recordatorio | antelación, enviado | de un plazo |
| Regalo | persona, ticket regalo (documento) | de un artículo |
| Enlace compartido | token, caducidad, revocado | da acceso a un documento |
| Devolución | estado, importe, justificante, historial de estados | de un artículo |
| Deseo | enlace, captura, tienda, precio objetivo, avisos activos | — |
| Lectura de deseo | precio, disponibilidad, fecha | de un deseo |
| Cambio | entidad, campo, valor anterior y nuevo, fecha | historial de todo lo anterior |

## Fases

1. **Interfaz** (actual): estructura, navegación y estados vacíos.
2. **Registro manual:** tickets, artículos, documentos, plazos con origen y regalos.
3. **Backend y almacenamiento privado:** cuentas, documentos privados, historial y búsqueda. Stack pendiente de decidir.
4. **Procesos en segundo plano:** recordatorios de vencimientos y enlaces de ticket regalo revocables.
5. **Lista de deseos con vigilancia** de precio y disponibilidad, y sus avisos.
6. **Lectura automática (OCR)** de tickets, siempre revisable.

No necesita IA generativa para su función principal.

## Interés técnico

Almacenamiento privado de documentos, relaciones entre tickets, artículos y devoluciones parciales, acceso limitado y revocable, tareas programadas, historial de cambios, búsqueda y extracción de datos revisable. Complementa a m4rket con gestión documental, permisos para compartir y procesos con fechas y estados.
