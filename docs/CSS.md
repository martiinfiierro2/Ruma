# Guía para retocar los estilos

La entrada es [src/styles/index.css](../src/styles/index.css): importa las hojas en orden y no contiene reglas. Cada hoja tiene una declaración por línea y sigue este orden: ajustes → reglas normales → estados → móvil → movimiento reducido.

La app es móvil: en pantallas de más de **760 px** se muestra en una columna centrada de `--app-width`; hasta 760 px ocupa toda la pantalla.

## Qué archivo abrir

| Quiero retocar… | Archivo |
| --- | --- |
| Fuentes locales (`@font-face`) | [fonts.css](../src/styles/fonts.css) |
| Colores claro y oscuro, tonos de estado, tipografía, radios, tiempos | [tokens.css](../src/styles/tokens.css) |
| Reset, títulos, controles nativos, foco, `.mono`, enlace de salto | [base.css](../src/styles/base.css) |
| Columna de la app, márgenes del contenido, títulos de página | [layout.css](../src/styles/layout.css) |
| Logo y palabra «ruma» | [logo.css](../src/styles/components/logo.css) |
| Botones (también `.button.is-danger`, en `--danger`), botón de icono, «+ Añadir», barra de acciones y tarjetas | [controls.css](../src/styles/components/controls.css) |
| Campos de formulario y buscador | [fields.css](../src/styles/components/fields.css) |
| Cabecera con logo y campana | [app-header.css](../src/styles/components/app-header.css) |
| Barra superior (volver, título, acciones) | [top-bar.css](../src/styles/components/top-bar.css) |
| Barra inferior Biblioteca · Escanear · Perfil | [tab-bar.css](../src/styles/components/tab-bar.css) |
| Etiquetas de estado | [state-tag.css](../src/styles/components/state-tag.css) |
| Selector segmentado | [segmented.css](../src/styles/components/segmented.css) |
| Filtros en chips | [chip-row.css](../src/styles/components/chip-row.css) |
| Aviso de cambio no guardado | [sync-error.css](../src/styles/components/sync-error.css) |
| Mensaje de listas vacías | [empty-state.css](../src/styles/components/empty-state.css) |
| Menú ⋯ de Ticket y Deseo | [options-menu.css](../src/styles/components/options-menu.css) |
| Biblioteca (tarjetas de Resguardos y Lista de deseos) | [biblioteca.css](../src/styles/pages/biblioteca.css) |
| Lista de Resguardos y miniatura del documento | [resguardos.css](../src/styles/pages/resguardos.css) |
| Ticket: plazos, papel, documento | [ticket.css](../src/styles/pages/ticket.css) |
| Revisar y guardar, Editar ticket, formulario de deseo | [ticket-form.css](../src/styles/pages/ticket-form.css) |
| Enseñar en caja | [caja.css](../src/styles/pages/caja.css) |
| Lista de deseos, ficha de un deseo, captura del formulario | [deseos.css](../src/styles/pages/deseos.css) |
| Escáner (cámara) | [escaner.css](../src/styles/pages/escaner.css) |
| Entrar o crear cuenta | [acceso.css](../src/styles/pages/acceso.css) |
| Perfil (también cuenta, cerrar sesión y borrar cuenta) | [perfil.css](../src/styles/pages/perfil.css) |

## Variables generales (`tokens.css`)

Los colores usan `light-dark(claro, oscuro)`: los dos valores están en la misma línea. Manda el sistema salvo que Perfil fije un tema (`data-theme="light"` o `"dark"` en `<html>`).

| Variable | Valor | Qué cambia |
| --- | --- | --- |
| `--font-body` | Inter | Texto |
| `--font-heading` | Bricolage Grotesque | Títulos y logo |
| `--font-mono` | IBM Plex Mono | Importes, fechas y contadores (clase `.mono`) |
| `--text-base` | `16px` | Tamaño base del texto |
| `--heading-weight` | `650` | Grosor de los títulos |
| `--ease-out` | `cubic-bezier(.23, 1, .32, 1)` | Curva de las transiciones |
| `--t-hover` | `160ms` | Duración de los cambios al pasar el puntero |
| `--t-press` | `120ms` | Duración del efecto al pulsar |
| `--t-menu` | `180ms` | Aparición del menú ⋯ |
| `--press-scale` | `.97` | Cuánto se encoge un botón al pulsarlo |
| `--app-width` | `480px` | Ancho de la columna de la app en escritorio |
| `--page-gutter` | `20px` | Margen lateral del contenido |
| `--radius`, `--radius-control`, `--radius-small` | `16px`, `12px`, `8px` | Esquinas de tarjetas, controles y piezas pequeñas |
| `--tap` | `44px` | Tamaño mínimo de cualquier objetivo táctil |
| `--bg` | `#f6f4ef` / `#1c1819` | Fondo de la app |
| `--backdrop` | `#ebe6e0` / `#141113` | Fondo alrededor de la columna en escritorio (en móvil, igual que `--bg`) |
| `--surface` | `#ffffff` / `#262123` | Tarjetas, barras y campos |
| `--paper` | `#fdfaf6` / `#2b2528` | Papel del ticket y miniaturas |
| `--ink` | `#2a2528` / `#efebec` | Texto principal |
| `--muted` | `#665e62` / `#b3a8ad` | Texto secundario |
| `--line` | `#ddd5d2` / `#3a3236` | Bordes |
| `--soft` | `#efe8e5` / `#2f292c` | Separadores y fondos suaves |
| `--accent` | `#6b2d5c` / `#e2a3cf` | Ciruela de la marca: botones y elementos activos |
| `--on-accent` | `#ffffff` / `#2a1424` | Texto sobre el acento |
| `--accent-soft` | `#f1e4ec` / `#3d2536` | Fondo suave del acento |
| `--accent-line` | `#c9b4c2` / `#6a4a60` | Bordes discontinuos y líneas del ticket |
| `--scan` | `#d63c8c` / `#ff6fb2` | Haz magenta del logo |
| `--focus` | `#1f5fbf` / `#9cc2ff` | Anillo de foco |
| `--danger` | `#8f1d2c` / `#ffb3bd` | Eliminar y errores |
| `--shadow` | sombra ciruela / negra | Sombras |
| `--tone-urgent-bg`, `--tone-urgent-ink` | `#fbe1e4`, `#8f1d2c` / `#4a1d25`, `#ffb3bd` | Estado «Pocos días…» |
| `--tone-soon-bg`, `--tone-soon-ink` | `#fcebd2`, `#7a4300` / `#45300f`, `#ffcf8a` | «Para devolver», «Para cambiar» |
| `--tone-active-bg`, `--tone-active-ink` | acento suave y acento | «Con garantía», «Rebajado» |
| `--tone-done-bg`, `--tone-done-ink` | `--soft`, `#4f484b` / `#c9bfc4` | «Acabado» |
| `--tone-none-ink` | `--muted` | «Sin plazos», «Sin vigilancia» (solo borde) |

Qué tono lleva cada estado se decide en `src/config/states.js` (`tone`). Con `prefers-reduced-motion` los tiempos pasan a `0ms` y `--press-scale` a `1`.

## Ajustes por hoja

| Hoja | Variable | Valor | Qué cambia |
| --- | --- | --- | --- |
| `layout.css` | `--app-desktop-margin` | `24px` | Margen de la columna con el borde de la ventana en escritorio |
| | `--app-content-top`, `--app-content-bottom` | `8px`, `32px` | Espacio arriba y abajo del contenido |
| | `--page-title-size` | `30px` | Títulos «Biblioteca» y «Perfil» |
| | `--section-title-size` | `18px` | Títulos de tarjeta («Plazos», «Apariencia»…) |
| | `--page-intro-size` | `14px` | Texto de introducción (Avisos) |
| `logo.css` | `--logo-size` | `44px` | Tamaño del símbolo |
| | `--logo-word-ratio` | `.40` | Tamaño de «ruma» respecto al símbolo |
| | `--logo-gap-ratio` | `.12` | Separación símbolo-palabra respecto al símbolo |
| | `--logo-word-weight`, `--logo-word-tracking` | `650`, `-.035em` | Grosor y espaciado de «ruma» |
| `controls.css` | `--button-height`, `--button-padding` | `48px`, `18px` | Alto y relleno lateral de los botones |
| | `--button-size`, `--button-weight` | `15px`, `600` | Texto de los botones |
| | `--add-button-size` | `14px` | Texto de «+ Añadir…» |
| | `--card-padding` | `16px` | Relleno de las tarjetas |
| | `--action-bar-padding` | `12px` | Relleno de la barra Descargar / Enviar / Guardar |
| `fields.css` | `--field-height` | `48px` | Alto de campos y desplegables |
| | `--field-label-size` | `13px` | Etiqueta de cada campo |
| | `--field-text-size` | `16px` | Texto escrito (16 px evita el zoom de iOS) |
| | `--field-gap` | `10px` | Separación entre campos de una fila |
| `app-header.css` | `--app-header-padding` | `8px` | Espacio sobre el logo |
| | `--app-header-gap` | `16px` | Espacio bajo la cabecera |
| `top-bar.css` | `--top-bar-title-size` | `20px` | Título de las pantallas interiores |
| | `--top-bar-gap` | `12px` | Espacio bajo la barra |
| `tab-bar.css` | `--tab-bar-height` | `64px` | Alto de la barra inferior |
| | `--tab-label-size` | `12px` | Texto de cada pestaña |
| | `--tab-central-size`, `--tab-central-radius` | `56px`, `18px` | Botón Escanear |
| | `--tab-central-lift` | `-20px` | Cuánto sobresale Escanear por encima de la barra |
| | `--tab-central-shadow` | sombra ciruela | Sombra de Escanear |
| `state-tag.css` | `--state-tag-size`, `--state-tag-padding` | `12px`, `4px 9px` | Texto y relleno de las etiquetas |
| `segmented.css` | `--segmented-padding`, `--segmented-size` | `4px`, `14px` | Relleno del selector y texto de las opciones |
| `chip-row.css` | `--chip-size`, `--chip-padding`, `--chip-gap` | `14px`, `14px`, `8px` | Texto, relleno y separación de los filtros |
| `sync-error.css` | `--sync-error-size`, `--sync-error-padding` | `14px`, `4px 4px 4px 14px` | Texto y relleno del aviso |
| | `--sync-error-gap` | `12px` | Espacio bajo el aviso |
| `empty-state.css` | `--empty-padding` | `24px 20px` | Relleno del mensaje |
| | `--empty-title-size`, `--empty-text-size` | `16px`, `14px` | Mensaje y detalle |
| `options-menu.css` | `--options-menu-width`, `--options-menu-offset` | `220px`, `4px` | Ancho del menú ⋯ y distancia al botón |
| | `--options-menu-text-size` | `15px` | Texto de las opciones del menú |
| `biblioteca.css` | `--shelf-gap`, `--shelf-padding` | `14px`, `20px` | Separación y relleno de las tarjetas |
| | `--shelf-min-height` | `168px` | Alto mínimo de cada tarjeta |
| | `--shelf-title-size`, `--shelf-text-size`, `--shelf-count-size` | `26px`, `14px`, `13px` | Título, descripción y contador |
| | `--shelf-icon-size`, `--shelf-go-size` | `52px`, `44px` | Icono de arriba y botón redondo › |
| `resguardos.css` | `--resguardos-gap` | `12px` | Separación entre buscador, filtros y lista |
| | `--ticket-row-padding`, `--ticket-row-min-height` | `12px`, `72px` | Relleno y alto mínimo de cada fila |
| | `--ticket-row-store-size`, `--ticket-row-text-size` | `16px`, `13px` | Tienda y texto secundario |
| | `--thumb-small-width`, `--thumb-small-height` | `40px`, `52px` | Miniatura en la lista |
| | `--thumb-medium-width`, `--thumb-medium-height` | `48px`, `62px` | Miniatura en el ticket |
| | `--thumb-large-width`, `--thumb-large-height` | `96px`, `124px` | Miniatura en Revisar |
| | `--thumb-radius` | `6px` | Esquinas de la miniatura |
| `ticket.css` | `--ticket-gap` | `14px` | Separación entre bloques del ticket |
| | `--ticket-text-size`, `--ticket-small-size` | `14px`, `12px` | Texto normal y pequeño |
| | `--receipt-padding`, `--receipt-store-size` | `18px`, `22px` | Relleno del papel y nombre de la tienda |
| | `--receipt-tooth` | `10px` | Tamaño de los dientes del borde del papel |
| | `--receipt-shadow` | `0 2px 8px var(--shadow)` | Sombra del papel |
| `ticket-form.css` | `--form-gap`, `--form-item-padding` | `14px`, `12px` | Separación entre secciones y relleno de cada artículo o plazo |
| | `--form-hint-size`, `--form-error-size` | `13px`, `14px` | Ayudas y errores |
| `caja.css` | `--caja-bg`, `--caja-ink`, `--caja-muted` | `#ffffff`, `#2a2528`, `#665e62` | Colores fijos: siempre blanco para el lector de la caja |
| | `--caja-padding`, `--caja-title-size`, `--caja-note-size` | `16px`, `18px`, `13px` | Relleno, título y nota |
| | `--caja-switch-size` | `14px` | Texto del selector Código / Ticket entero |
| | `--caja-crop-line`, `--caja-crop-line-width` | `#ff6fb2`, `3px` | Color y grosor del recuadro al marcar el código |
| | `--caja-crop-shade` | `rgba(20, 17, 19, .55)` | Oscurecido de la foto fuera del recuadro |
| `deseos.css` | `--deseos-gap` | `12px` | Separación entre resumen y lista |
| | `--wish-row-padding`, `--wish-row-min-height` | `12px`, `72px` | Relleno y alto mínimo de cada fila |
| | `--wish-row-name-size`, `--wish-row-text-size` | `16px`, `13px` | Producto y texto secundario de la fila |
| | `--wish-gap` | `14px` | Separación entre bloques de la ficha |
| | `--wish-name-size`, `--wish-text-size`, `--wish-price-size` | `22px`, `14px`, `18px` | Nombre, texto y precios de la ficha |
| | `--wish-capture-max-height` | `320px` | Alto máximo de la captura en la ficha |
| | `--wish-form-capture-height` | `160px` | Alto de la captura en el formulario |
| `escaner.css` | `--escaner-bg`, `--escaner-ink`, `--escaner-muted`, `--escaner-control-bg` | `#141113`, `#efebec`, `#d9cfd4`, `#2a2427` | Colores fijos: el escáner siempre es oscuro |
| | `--escaner-corner`, `--escaner-beam` | `#e2a3cf`, `#ff6fb2` | Esquinas del encuadre y haz |
| | `--escaner-corner-size`, `--escaner-corner-width`, `--escaner-corner-radius` | `52px`, `6px`, `20px` | Tamaño, grosor y curva de las esquinas |
| | `--escaner-frame-inset` | `28px` | Distancia del encuadre al borde de la imagen |
| | `--escaner-shutter-size`, `--escaner-side-size` | `76px`, `48px` | Disparador y botones Galería / PDF |
| | `--escaner-title-size`, `--escaner-hint-size`, `--escaner-label-size` | `18px`, `15px`, `12px` | Título, indicación y etiquetas |
| | `--escaner-beam-duration` | `2400ms` | Recorrido del haz (sin animación con movimiento reducido) |
| `acceso.css` | `--acceso-gap`, `--acceso-top` | `14px`, `48px` | Separación entre bloques y espacio sobre el logo |
| | `--acceso-title-size`, `--acceso-text-size` | `26px`, `14px` | Título y texto (explicación y errores) |
| `perfil.css` | `--profile-gap`, `--profile-text-size` | `12px`, `14px` | Separación entre tarjetas y texto (también nombre, correo y errores de la cuenta) |

## Antes de añadir otra regla

Busca la clase en su hoja y cambia primero su bloque `AJUSTES`. Revisa después móvil, escritorio y los dos temas. No añadas copias del selector al final ni `!important`.
