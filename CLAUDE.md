# Ruma · CLAUDE.md

Cartera digital de tickets, regalos, devoluciones y lista de deseos. React 19 + Vite 8 + react-router-dom 7. Fase actual: solo interfaz, sin almacenamiento ni backend. Producto y reglas del dominio: `PRODUCT.md`. Dónde está cada cosa: tabla «Dónde retocar» del `README.md`.

## Comandos

```powershell
npm ci
npm start                 # http://127.0.0.1:5176 (puerto fijo)
npm run lint
npm run check:structure   # carpetas permitidas, imports rotos y archivos sin usar
npm run build
```

Lint, `check:structure` y build en verde antes de dar un cambio por terminado.

## Reglas del proyecto

- Textos, áreas, estados y parámetros en `src/config/`, nunca escritos dentro de los componentes.
- Cuando un área tenga funcionalidad propia, su lógica y componentes van en `src/features/<área>/` y su pantalla deja de usar `pages/Area.jsx`.
- Ninguna carpeta nueva en `src/` sin añadirla a `allowed` en `scripts/check-structure.mjs` y al árbol del README.
- No inventar datos de ejemplo, plazos ni condiciones. Todo plazo lleva su origen (ticket, política del comercio o manual).
- La vigilancia de deseos exige enlace al producto y respeta las condiciones de uso de cada tienda; lo extraído automáticamente siempre es revisable.
- No decidir el stack del backend sin preguntar.
- Al añadir o mover un archivo o variable, actualizar el README y `docs/CSS.md` en el mismo cambio.
