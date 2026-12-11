# Ruma

Cartera digital de tickets, regalos, devoluciones y lista de deseos. Tener cada justificante localizado, saber qué puedes gestionar todavía y recordar lo que está pendiente. Una *ruma* es un montón de cosas apiladas: lo que suelen acabar siendo los tickets.

Alcance, funciones, modelo de datos y fases: **[PRODUCT.md](./PRODUCT.md)**.

## Estado actual

Esqueleto de la interfaz en React 19 + Vite 8 + react-router-dom 7. Hay inicio con los cuatro bloques de pendientes, menú y una pantalla por área. **Todavía no se guarda nada**: no hay registro, almacenamiento, backend, avisos ni vigilancia de precios. Las listas muestran su estado vacío; no se inventan datos de ejemplo. La identidad visual es provisional.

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
| Colores, fuentes, anchos, márgenes y radios generales | `src/styles/tokens.css` |
| Áreas del menú, sus rutas y sus textos | `src/config/areas.js` (`areas`) |
| Bloques de la pantalla inicial y su orden | `src/config/areas.js` (`homeBlocks`) |
| Estados de una devolución, origen de plazos, tipos de aviso de deseos | `src/config/states.js` |
| Avisos por defecto antes de un vencimiento | `reminderDefaults` en `src/config/states.js` |
| Tipos y tamaño máximo de documentos | `documentRules` en `src/config/states.js` |
| Cabecera y menú | `src/components/Header.jsx`, `src/styles/components/header.css` |
| Mensaje de listas vacías | `src/components/EmptyState.jsx`, `src/styles/components/empty-state.css` |
| Pantalla inicial | `src/pages/Home.jsx`, `src/styles/pages/home.css` |
| Pantalla común de las áreas | `src/pages/Area.jsx`, `src/styles/pages/area.css` |
| Rutas | `src/app/App.jsx` (se generan desde `areas`) |
| Icono de la pestaña | `public/favicon.svg` (provisional) |

Cada hoja de `styles/components/` y `styles/pages/` empieza con un bloque `AJUSTES` con sus parámetros frecuentes. Cambia esos valores antes de tocar las reglas de debajo.

## Organización

```text
src/
  main.jsx               Arranque y router
  app/App.jsx            Estructura de la app y rutas
  pages/                 Una pantalla por ruta
  components/            Piezas compartidas (cabecera, estado vacío…)
  features/              Lógica y componentes de cada área cuando crezca (tickets/, devoluciones/, regalos/, deseos/)
  config/                Textos, áreas, estados y parámetros editables, comentados
  styles/
    index.css            Entrada única: solo @import
    tokens.css           Valores generales y tema oscuro
    base.css, layout.css
    components/          Una hoja por componente compartido
    pages/               Una hoja por pantalla, con su móvil y movimiento reducido
public/                  Archivos servidos tal cual
scripts/                 Auditoría de estructura
docs/                    Guías de retoque
```

`scripts/check-structure.mjs` rechaza carpetas de `src/` que no estén en esa lista, imports rotos y archivos que nadie importa.
