# Registro de cambios

## 15/12/2026 · Backend, cuentas y base de datos

**Qué se cambió.** Los datos dejan el navegador y pasan a una cuenta:

- API Express + Sequelize sobre Postgres (Neon): cuentas, tickets con artículos, plazos y documento, deseos con captura.
- Sesión en cookie HttpOnly, control de origen, límites de uso, validación de archivos por su firma y CSP en `vercel.json`.
- La API usa el usuario limitado `ruma_app`; solo `main` despliega en Vercel.
- App: pantalla de acceso, Perfil con cerrar sesión y borrar cuenta, avisos de error al cargar o guardar. Se elimina IndexedDB.
- Datos de demostración generados (68 tickets con PDF, 28 deseos, 3 cuentas), solo para la rama `dev`.
- `documentRules.maxSizeMb` baja de 10 a 4 por el límite de Vercel.

**Archivos.**

- Nuevos: `backend/`, `api/index.js`, `database/`, `vercel.json`, `scripts/base-datos.mjs`, `scripts/generar-semilla.mjs`, `src/app/api.js`, `src/features/cuenta/`, `src/components/LoadError.jsx`, `SyncError.jsx`, `styles/components/sync-error.css`, `styles/pages/acceso.css`, `docs/BACKEND.md`.
- Cambiados: proveedores de tickets y deseos, páginas que guardan, `Perfil.jsx`, `App.jsx`, `src/config/`, `vite.config.js`, `package.json`, README, `docs/CSS.md`, `CLAUDE.md` y `PRODUCT.md`.
- Eliminado: `src/app/storage.js`.

**Cómo se verificó.**

- `npm run lint`, `npm run check:structure` y `npm run build` en verde.
- Los 68 PDF de la semilla validados (tablas xref y longitudes) y uno abierto a mano.
- API sin base: sin sesión 401, ruta desconocida 404, otro origen 403, JSON roto 400.
- 16/12/2026: `npm run check:api` en Neon (base temporal, ya borrada): 11 de 11 pruebas. Migración y semilla cargadas en la rama `dev`; acceso como Lucía, sus 42 tickets y un PDF a través de la web.
- `npm start` arranca API y web juntas (`scripts/arrancar.mjs`), comprobado en local.
- Arreglos al probar: parámetros con tipo en la semilla de cuentas, lanzador de pruebas para Node 24 y `db:migrar` rellena las líneas vacías de `.env.local` en vez de añadir otras.
- Pendiente: recorrido completo en navegador y preparar producción (rama `main` de Neon y variables de Vercel).

## 11/12/2026 · App móvil

**Qué se cambió.** Se sustituyó el esqueleto (inicio con cuatro bloques y una pantalla por área) por la app móvil según los bocetos aprobados:

- Biblioteca con Resguardos y Lista de deseos.
- Lista de Resguardos con buscador y filtros.
- Escáner: cámara, galería o PDF.
- Revisar y guardar, con varios plazos y su origen.
- Ticket: estado calculado, papel con artículos y destino, documento original, Descargar / Enviar y menú ⋯ con Editar y Eliminar.
- Enseñar en caja.
- Avisos.
- Perfil con tema Sistema / Claro / Oscuro.

Marca: paleta ciruela, Inter, Bricolage Grotesque e IBM Plex Mono locales, y logo «Marco de escaneo» claro y oscuro. Los tickets viven en memoria.

**Archivos.**

- Nuevos: `src/config/navigation.js`, `src/config/texts.js`, `src/app/useTheme.js`.
- `src/features/resguardos/`, `src/features/escaner/` y `src/features/deseos/`.
- Componentes en `src/components/`.
- Pantallas en `src/pages/`.
- Hojas en `src/styles/` (`fonts.css`, componentes y pantallas).
- `src/assets/fonts/` y `src/assets/brand/`.
- Cambiados: `src/config/states.js`, `index.html`, `README.md` y `docs/CSS.md`.
- Eliminados: `src/config/areas.js`, `Header.jsx`, `Home.jsx` y `Area.jsx`, con sus hojas `header.css`, `home.css` y `area.css`.

**Cómo se verificó.**

- `npm run lint`, `npm run check:structure` y `npm run build` en verde.
- Recorrido con Playwright sobre Edge, en móvil (390 × 844) y escritorio (1280 × 860), con tema claro y oscuro del sistema. El recorrido:
  1. Abre cada pantalla vacía.
  2. Abre la cámara (simulada).
  3. Sube una foto.
  4. Comprueba que la tienda es obligatoria y que cada plazo exige su origen.
  5. Guarda un ticket con devolución y garantía, y comprueba el estado «Pocos días para devolver».
  6. Abre el menú ⋯ y Enseñar en caja.
  7. Pasa el ticket a regalo, y el total desaparece.
  8. Filtra por «Acabados».
  9. Cambia el tema desde Perfil.
  10. Elimina el ticket.
- Sin errores de consola ni desbordamiento horizontal.


## Guardado en el dispositivo · 15/12/2026

**Qué se cambió.** Los tickets dejan de vivir solo en memoria: se guardan en IndexedDB con su documento original (Blob) y se recuperan al abrir la app. La URL del documento se crea al cargar y no se guarda. Si el navegador no deja guardar, la app sigue en memoria y Perfil lo avisa. No es el almacenamiento privado con cuentas de PRODUCT.md: no hay backend ni sincronización.

**Archivos.** Nuevos: `src/config/storage.js`, `src/app/storage.js`. Cambiados: `TicketsProvider.jsx`, `TicketsContext.js`, `Perfil.jsx`, `texts.js`, `README.md`.

**Cómo se verificó.** Lint, `check:structure` y build en verde. Sin recorrido de navegador (Martín pidió no hacer pruebas en esta tanda).

## Lista de deseos · 15/12/2026

**Qué se cambió.** La Lista de deseos deja de ser solo un estado vacío. Se añade un deseo con su botón (no con el escáner): enlace, producto, tienda (propuesta a partir del enlace y editable), precio, tu precio y una captura opcional. Se guarda en el dispositivo como los tickets. La ficha muestra la captura, los precios y cuánto falta para tu precio, y abre el enlace en la tienda. Todos los deseos están «Sin vigilancia»: vigilar el precio necesita servidor y no existe. Solo se aceptan enlaces http y https. El menú ⋯ del ticket pasa a ser un componente compartido (`OptionsMenu`) con su hoja propia.

**Archivos.** Nuevos: `src/features/deseos/` (`DeseosProvider.jsx`, `DeseosContext.js`, `wishValues.js`, `DeseoForm.jsx`, `WishRow.jsx`, `WishThumb.jsx`, `DeseoPage.jsx`, `NuevoDeseoPage.jsx`, `EditarDeseoPage.jsx`), `src/components/OptionsMenu.jsx`, `src/styles/components/options-menu.css`, `src/styles/pages/deseos.css`. Cambiados: `DeseosPage.jsx`, `TicketPage.jsx`, `App.jsx`, `Biblioteca.jsx`, `navigation.js`, `texts.js`, `ticket.css`, `ticket-form.css`, `index.css`, `README.md`, `docs/CSS.md`. Eliminado: `TicketMenu.jsx`.

**Cómo se verificó.** Lint, `check:structure` y build en verde. Sin recorrido de navegador (Martín pidió no hacer pruebas en esta tanda).

## Código de barras en Enseñar en caja · 15/12/2026

**Qué se cambió.** En Enseñar en caja, con un ticket en foto, se puede marcar el código de barras arrastrando un recuadro sobre la foto (o con flechas y Mayús + flechas). Se guarda solo el recuadro con el ticket; la foto no se modifica. Después la pantalla enseña el código ampliado a todo el ancho y deja cambiar a «Ticket entero», volver a marcar o quitar el recorte. Los PDF no cambian.

**Archivos.** Nuevos: `src/features/resguardos/BarcodeCrop.jsx`, `BarcodeView.jsx`, `barcodeBox.js`. Cambiados: `CajaPage.jsx`, `src/config/states.js` (`barcodeCrop`), `texts.js`, `caja.css`, `README.md`, `docs/CSS.md`.

**Cómo se verificó.** Lint, `check:structure` y build en verde. Sin recorrido de navegador (Martín pidió no hacer pruebas en esta tanda).

## Favicon definitivo · 15/12/2026

**Qué se cambió.** El favicon provisional (tres tickets en verde y beige, fuera de la paleta) pasa a ser el logo «Marco de escaneo» simplificado para 16 y 32 px: esquinas del marco, dos tickets, cabecera, código de barras y haz. Usa los colores de `logo-claro.svg` y `logo-oscuro.svg` y cambia con el tema del sistema.

**Archivos.** `public/favicon.svg`, `README.md`.

**Cómo se verificó.** Captura del SVG en tema claro y oscuro. Sin recorrido de la app.

## PRODUCT.md al día · 15/12/2026

**Qué se cambió.** `PRODUCT.md` recoge las decisiones de interfaz del 11/12/2026 (sin pantalla de inicio, Biblioteca · Escanear · Perfil, sin seguimiento de devoluciones ni enlaces revocables, regalos solo con su ticket, código de barras en Enseñar en caja), las funciones que existen, el modelo de datos actual y el estado de cada fase.

**Archivos.** `PRODUCT.md`, `README.md`.

**Cómo se verificó.** Revisión del texto contra el código y las decisiones guardadas.

## Tema guardado · 15/12/2026

**Qué se cambió.** El tema elegido en Perfil (Sistema, Claro u Oscuro) se guarda en localStorage y se recupera al abrir la app. Un valor no válido o un navegador sin almacenamiento vuelven a «Sistema».

**Archivos.** `src/app/useTheme.js`, `src/config/storage.js` (`themeKey`), `README.md`.

**Cómo se verificó.** Lint, `check:structure` y build en verde. Sin recorrido de navegador.
