# Ruma · producto

## Para qué sirve

Una cartera digital de tickets, regalos, devoluciones y deseos. Resuelve tres problemas: tener el justificante localizado, saber qué puedes gestionar todavía y recordar lo que está pendiente.

Ejemplo: compras tres prendas en un mismo ticket; una es para regalar y otra quieres devolverla. Ruma marca cada artículo por separado y conserva su relación con el ticket original.

## Decisiones de interfaz (11/12/2026)

Tomadas sobre los bocetos. Sustituyen a lo que decía antes este documento sobre la pantalla inicial, el seguimiento de devoluciones y los enlaces compartidos.

- **Sin pantalla de inicio ni recomendaciones.** La idea es tener los tickets a mano y ordenados. Lo urgente llega por **notificaciones**: cuando una garantía o un plazo va a acabar y cuando cambia un deseo. Desde la notificación se abre el elemento.
- **Navegación: Biblioteca · Escanear · Perfil.** Biblioteca es la primera pantalla y separa **Resguardos** y **Lista de deseos**, cada una con su número de elementos. Dentro se navega con flecha atrás; sin bloques de «vencen pronto».
- **El escáner es solo para documentos.** La cámara solo hace la foto (o se sube una imagen o un PDF); el tipo (ticket o ticket regalo) se elige al guardar. Los deseos se añaden con su propio botón.
- **El formulario cambia según el tipo:** un ticket regalo no pide importes.
- **Documento original:** no se edita. Se descarga o se envía, y solo desaparece si se elimina el ticket.
- **En el ticket:** el código de barras se marca sobre la foto original y se enseña ampliado con «Enseñar en caja».
- **Sin seguimiento de devoluciones.** No hay acceso a los datos de las tiendas: «Devolver» solo marca el artículo y muestra su plazo.
- **Regalos:** solo se guarda el ticket regalo. No se registra el destinatario; si hace falta, se envía por WhatsApp o correo desde el menú de compartir del sistema.
- **Estados visibles en las listas:** en resguardos, la situación (acabado, con garantía, pocos días); en deseos, el estado en la tienda (rebajado, fuera de stock, disponible de nuevo o sin vigilancia).
- **Listas vacías:** muestran 0 elementos y nada más. No se inventan datos de ejemplo.
- **Filtros:** solo chips. Las opciones de cada ticket o deseo (editar, eliminar) van en su menú ⋯.
- **Escritorio y móvil:** la app tiene que funcionar en los dos. La forma (PWA, app empaquetada o web adaptable) está pendiente de decidir.

## Funciones

- **Guardar tickets.** Fotografiarlos o subir una imagen o PDF, indicando tipo, tienda, fecha, artículos y su destino (propio, regalo o devolver).
- **Controlar plazos.** Varios plazos por ticket (devolución, cambio, garantía), cada uno con su origen, y avisos antes de que acaben.
- **Enseñar en caja.** El documento original sobre blanco, con la pantalla encendida y el código de barras ampliado.
- **Lista de deseos.** Guardar productos con su enlace, precio, el precio que quieres pagar y, opcionalmente, una captura. Con vigilancia (fase 5), avisar cuando cambian: rebaja, fuera de stock o vuelve a estar disponible.

## Reglas del dominio

- **Todo plazo y toda condición tienen un origen confirmado:** impreso en el ticket, política del comercio o introducido a mano. La app no supone plazos.
- En compras presenciales, la devolución por cambio de opinión depende, en general, de las condiciones que ofrezca el establecimiento (información del Ministerio de Consumo). Por eso el origen de cada condición se guarda y se muestra.
- Un artículo pertenece a un único ticket. Marcar «Devolver» es por artículo.
- **Vigilancia de deseos:** necesita el enlace a la página del producto; una captura sola sirve para identificarlo, no para vigilarlo. Se leerán preferentemente los datos estructurados que publique la tienda (precio y disponibilidad), con una frecuencia moderada y respetando sus condiciones de uso. Si una tienda no permite leerlos, el deseo queda sin vigilancia y se indica.
- Los datos extraídos automáticamente (OCR, lectura de la web, tienda sacada del enlace) siempre se pueden revisar y corregir antes de darlos por buenos.

## Modelo de datos (borrador)

| Entidad | Campos principales | Relación |
| --- | --- | --- |
| Ticket | tipo (ticket o regalo), tienda, fecha, total, documento, recuadro del código de barras | tiene artículos y plazos |
| Artículo | descripción, precio, destino (propio / regalo / devolver) | pertenece a un ticket |
| Plazo | tipo (devolución, cambio, garantía), duración o fecha límite, origen | de un ticket |
| Recordatorio | antelación, enviado | de un plazo |
| Deseo | enlace, nombre, tienda, precio, tu precio, captura | — |
| Lectura de deseo | precio, disponibilidad, fecha | de un deseo |
| Cambio | entidad, campo, valor anterior y nuevo, fecha | historial de todo lo anterior |

## Fases

1. **Interfaz:** estructura, navegación y estados vacíos. Hecha.
2. **Registro manual:** tickets, artículos, documentos, plazos con origen, Enseñar en caja y lista de deseos, guardados en el dispositivo. Hecha (sin cuentas ni sincronización).
3. **Backend y almacenamiento privado:** cuentas, tickets, documentos y deseos en Postgres (Neon) con API Express. Hecha la base; pendientes historial de cambios y búsqueda en el servidor.
4. **Procesos en segundo plano:** notificaciones de plazos.
5. **Lista de deseos con vigilancia** de precio y disponibilidad, y sus notificaciones.
6. **Lectura automática (OCR)** de tickets, siempre revisable.

No necesita IA generativa para su función principal.

## Interés técnico

Almacenamiento privado de documentos, relaciones entre tickets, artículos y plazos, tareas programadas y notificaciones, historial de cambios, búsqueda y extracción de datos revisable. Complementa a m4rket con gestión documental y procesos con fechas y estados.
