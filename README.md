# Ruma

Cartera digital de tickets, regalos, devoluciones y lista de deseos. Tener cada justificante localizado, saber qué puedes gestionar todavía y recordar lo que está pendiente. Una *ruma* es un montón de cosas apiladas: lo que suelen acabar siendo los tickets.

Alcance, funciones, modelo de datos y fases: **[PRODUCT.md](./PRODUCT.md)**.

## Estado actual

**App móvil** en React 19 + Vite 8 + react-router-dom 7. En escritorio se muestra en una columna centrada; la versión de escritorio propia está diseñada pero sin programar.

Funciona: Biblioteca (Resguardos y Lista de deseos), lista de Resguardos con buscador y filtros, escáner (cámara, galería o PDF), Revisar y guardar con varios plazos y su origen, detalle del ticket con estado calculado, Descargar / Enviar el documento original, Editar y Eliminar desde el menú ⋯, Enseñar en caja (pantalla encendida con Wake Lock, y el código de barras marcado sobre la foto y ampliado), Lista de deseos (añadir con enlace, precio, tu precio y captura; ver, editar y eliminar), Avisos, y Perfil con tema Sistema / Claro / Oscuro.

**Se guarda en el dispositivo**: tickets (con su documento original) y deseos quedan en el navegador (IndexedDB) y sobreviven a recargar. No se sincronizan entre dispositivos: no hay cuentas, backend, notificaciones, OCR ni vigilancia de precios. No se inventan datos de ejemplo.

Pendiente de diseño o de decisión: generar un PDF a partir de la foto (necesita una dependencia), OCR, favicon definitivo (`public/favicon.svg` sigue siendo provisional) y la actualización de `PRODUCT.md` con las decisiones de interfaz.

## Arrancar

Requisitos: Node.js 22.12 o posterior y npm.

```powershell
npm ci
npm start
```

Abrir **http://127.0.0.1:5176**. El puerto es fijo y distinto de Portafolio (5174) y Proyecta (5175).

Comprobaciones antes de dar un cambio por terminado:

```powershell
npm run lint
npm run check:structure   # carpetas permitidas, imports rotos y archivos sin usar
npm run build
```

## Dónde retocar

Guía de estilos y variables: **[docs/CSS.md](./docs/CSS.md)**.

| Quiero cambiar… | Archivo |
| --- | --- |
| Colores claro y oscuro, fuentes, radios y tiempos | `src/styles/tokens.css` |
| Archivos de fuente | `src/assets/fonts/` (licencia al lado), declarados en `src/styles/fonts.css` |
| Logo | `src/assets/brand/logo-claro.svg`, `logo-oscuro.svg`; `src/components/Logo.jsx`, `src/styles/components/logo.css` |
| Textos de cualquier pantalla | `src/config/texts.js` |
| Rutas, barra inferior, apartados de Biblioteca | `src/config/navigation.js` (`routes`, `tabs`, `tabBarPaths`, `shelves`) |
| Tipos de documento, destinos de artículo, tipos y origen de plazos | `src/config/states.js` |
| Etiquetas y tono de cada estado, filtros de Resguardos, estados de deseos | `src/config/states.js` (`deadlineTypes`, `ticketStates`, `ticketFilters`, `wishStates`) |
| Cuándo un plazo pasa a «Pocos días» y avisos por defecto | `reminderDefaults` en `src/config/states.js` (`urgentDays` usa el primer aviso) |
| Tipos y tamaño máximo de documentos | `documentRules` en `src/config/states.js` |
| Resolución y calidad de la foto de la cámara | `cameraSettings` en `src/config/states.js` |
| Cálculo de plazos, estado y orden | `src/features/resguardos/deadlines.js` |
| Formato de fechas e importes | `src/features/resguardos/format.js` |
| Tickets guardados (añadir, editar, eliminar, borrador) | `src/features/resguardos/TicketsProvider.jsx` |
| Base del dispositivo (nombre, versión, almacenes) | `src/config/storage.js`; acceso en `src/app/storage.js` |
| Descargar y enviar el documento | `src/features/resguardos/documentFile.js` |
| Formulario de ticket y sus valores iniciales | `src/features/resguardos/TicketForm.jsx`, `ticketValues.js` |
| Pantallas de Resguardos, Ticket, Editar, Caja | `src/features/resguardos/*Page.jsx` |
| Recuadro del código de barras (inicial, mínimo, paso de teclado) | `src/config/states.js` (`barcodeCrop`) |
| Marcar y ampliar el código de barras | `src/features/resguardos/BarcodeCrop.jsx`, `BarcodeView.jsx`, `barcodeBox.js` |
| Cámara y validación de archivos | `src/features/escaner/useCamera.js`, `documents.js` |
| Escáner y Revisar y guardar | `src/features/escaner/EscanerPage.jsx`, `RevisarPage.jsx` |
| Deseos guardados (añadir, editar, eliminar) | `src/features/deseos/DeseosProvider.jsx` |
| Enlace válido, tienda sacada del enlace, captura | `src/features/deseos/wishValues.js` |
| Formulario de deseo | `src/features/deseos/DeseoForm.jsx` |
| Pantallas de Lista de deseos, Deseo, Nuevo, Editar | `src/features/deseos/*Page.jsx` |
| Menú ⋯ de Ticket y Deseo | `src/components/OptionsMenu.jsx` |
| Biblioteca, Avisos, Perfil, pantalla inexistente | `src/pages/` |
| Tema elegido en Perfil | `src/app/useTheme.js` |
| Estructura y rutas | `src/app/App.jsx` |
| Estilo de una pantalla o componente | ver la tabla de `docs/CSS.md` |
| Icono de la pestaña | `public/favicon.svg` (provisional) |

Cada hoja de `styles/components/` y `styles/pages/` empieza con un bloque `AJUSTES` con sus parámetros frecuentes. Cambia esos valores antes de tocar las reglas de debajo.

## Organización

```text
src/
  main.jsx               Arranque y router
  app/                   App.jsx (estructura y rutas), useTheme.js (tema de Perfil) y storage.js (IndexedDB)
  pages/                 Pantallas sin lógica propia: Biblioteca, Avisos, Perfil, NotFound
  components/            Piezas compartidas: cabeceras, barra inferior, logo, iconos, etiquetas, selectores, estado vacío
  features/
    resguardos/          Tickets guardados en el dispositivo, plazos y estado, lista, ticket, formulario, editar, caja
    escaner/             Cámara, validación de archivos, escáner y Revisar y guardar
    deseos/              Deseos guardados en el dispositivo, lista, ficha, formulario, nuevo y editar
  config/                navigation.js, states.js, texts.js: rutas, reglas del dominio y textos, comentados
  assets/
    brand/               Logo claro y oscuro
    fonts/               Inter, Bricolage Grotesque, IBM Plex Mono (OFL, licencia al lado)
  styles/
    index.css            Entrada única: solo @import
    fonts.css            @font-face de las fuentes locales
    tokens.css           Valores generales, paleta claro/oscuro con light-dark()
    base.css, layout.css
    components/          Una hoja por componente compartido
    pages/               Una hoja por pantalla, con su móvil y movimiento reducido
public/                  Archivos servidos tal cual
scripts/                 Auditoría de estructura
docs/                    Guías de retoque (CSS.md) y registro de cambios (CAMBIOS.md)
```

`scripts/check-structure.mjs` rechaza carpetas de `src/` que no estén en esa lista, imports rotos y archivos que nadie importa.
