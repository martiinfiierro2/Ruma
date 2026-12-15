# Registro de cambios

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
