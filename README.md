# Ruma

Cartera digital de tickets, regalos, devoluciones y lista de deseos. Tener cada justificante localizado, saber qué puedes gestionar todavía y recordar lo que está pendiente. Una *ruma* es un montón de cosas apiladas: lo que suelen acabar siendo los tickets.

Alcance, funciones, modelo de datos y fases: **[PRODUCT.md](./PRODUCT.md)**.

## Estado actual

**App móvil** en React 19 + Vite 8 + react-router-dom 7, con **API propia** (Express + Sequelize sobre Postgres en Neon). Detalle del backend y su seguridad: **[docs/BACKEND.md](./docs/BACKEND.md)**. En escritorio se muestra en una columna centrada; la versión de escritorio propia está diseñada pero sin programar.

Funciona: cuentas (crear, entrar, salir y borrar), Biblioteca (Resguardos y Lista de deseos), lista de Resguardos con buscador y filtros, escáner (cámara, galería o PDF), Revisar y guardar con varios plazos y su origen, detalle del ticket con estado calculado, Descargar / Enviar el documento original, Editar y Eliminar desde el menú ⋯, Enseñar en caja (pantalla encendida con Wake Lock, y el código de barras marcado sobre la foto y ampliado), Lista de deseos (añadir con enlace, precio, tu precio y captura; ver, editar y eliminar), Avisos, y Perfil con tema Sistema / Claro / Oscuro.

**Se guarda en tu cuenta**: tickets, documentos originales, deseos y capturas viven en Postgres y se ven desde cualquier dispositivo. Aún no hay notificaciones, OCR ni vigilancia de precios. Los datos de ejemplo existen solo en la base de desarrollo y van marcados como demostración.

Pendiente de diseño o de decisión: generar un PDF a partir de la foto (necesita una dependencia), OCR y la forma de la versión de escritorio.

## Arrancar

Requisitos: Node.js 22.12 o posterior, npm y un `backend/.env.local` copiado de `backend/.env.example` con las conexiones a Neon.

```powershell
npm ci
npm start           # API (127.0.0.1:3046) y web juntas; Ctrl+C cierra las dos
```

Para arrancar solo una parte: `npm run start:api` o `npm run start:web`.

Abrir **http://127.0.0.1:5176**. El puerto es fijo y distinto de Portafolio (5174) y Proyecta (5175).

Comprobaciones antes de dar un cambio por terminado:

```powershell
npm run lint
npm run check:structure   # carpetas permitidas, imports rotos y archivos sin usar
npm run build
npm run check:api         # pruebas de la API en una base temporal
```

Base de datos (`db:migrar`, `db:semilla`, `db:produccion`): ver [docs/BACKEND.md](./docs/BACKEND.md). Escriben en Neon: confirmar antes.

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
| Llamadas a la API y aviso de sesión caducada | `src/app/api.js` |
| Sesión de la app (entrar, crear cuenta, salir, borrar) | `src/features/cuenta/CuentaProvider.jsx`; pantalla en `AccesoPage.jsx` |
| Aviso de cambio no guardado y error de carga | `src/components/SyncError.jsx`, `LoadError.jsx` |
| API, base de datos, límites, permisos y datos de demostración | ver la tabla de `docs/BACKEND.md` |
| Qué arranca `npm start` | `scripts/arrancar.mjs` |
| Cabeceras, CSP y ramas que despliegan en Vercel | `vercel.json` |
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
| Tema elegido en Perfil (lo único que se guarda en el navegador) | `src/app/useTheme.js`; clave en `src/config/storage.js` (`themeKey`) |
| Estructura y rutas | `src/app/App.jsx` |
| Estilo de una pantalla o componente | ver la tabla de `docs/CSS.md` |
| Icono de la pestaña (claro y oscuro según el sistema) | `public/favicon.svg` |

Cada hoja de `styles/components/` y `styles/pages/` empieza con un bloque `AJUSTES` con sus parámetros frecuentes. Cambia esos valores antes de tocar las reglas de debajo.

## Organización

```text
src/
  main.jsx               Arranque y router
  app/                   App.jsx (estructura y rutas), useTheme.js (tema de Perfil) y api.js (llamadas a la API)
  pages/                 Pantallas sin lógica propia: Biblioteca, Avisos, Perfil, NotFound
  components/            Piezas compartidas: cabeceras, barra inferior, logo, iconos, etiquetas, selectores, estado vacío
  features/
    cuenta/              Sesión y pantalla de acceso
    resguardos/          Tickets guardados en la cuenta, plazos y estado, lista, ticket, formulario, editar, caja
    escaner/             Cámara, validación de archivos, escáner y Revisar y guardar
    deseos/              Deseos guardados en la cuenta, lista, ficha, formulario, nuevo y editar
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
backend/
  app.js, servidor.js    API Express y arranque local
  config/                ajustes.js, limites.js, entorno.js
  base/, modelos/        Conexión y tablas (Sequelize)
  middleware/            Sesión, cabeceras, origen y límites de uso
  rutas/                 cuenta, tickets y deseos
  servicios/             Formato de datos y validación de archivos
  pruebas/               Pruebas de la API (node:test)
api/index.js             Función de Vercel que sirve la API
database/                migraciones/, semilla.sql y cuentas-demo.json
scripts/                 Auditoría de estructura, arrancar.mjs (npm start), base-datos.mjs y generar-semilla.mjs
docs/                    CSS.md, BACKEND.md y registro de cambios (CAMBIOS.md)
```

`scripts/check-structure.mjs` rechaza carpetas de `src/` que no estén en esa lista, imports rotos y archivos que nadie importa.
