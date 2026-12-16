# Ruma · CLAUDE.md

Cartera digital de tickets, regalos, devoluciones y lista de deseos. React 19 + Vite 8 + react-router-dom 7. Backend propio: Express + Sequelize sobre Postgres (Neon), detallado en `docs/BACKEND.md`. Producto y reglas del dominio: `PRODUCT.md`. Dónde está cada cosa: tabla «Dónde retocar» del `README.md`.

## Comandos

```powershell
npm ci
npm start                 # API + web: http://127.0.0.1:5176 (puerto fijo)
npm run lint
npm run check:structure   # carpetas permitidas, imports rotos y archivos sin usar
npm run build
npm run start:api | start:web   # solo una parte (API en 127.0.0.1:3046)
npm run check:api         # pruebas en una base temporal
npm run db:migrar | db:semilla | db:produccion   # escriben en Neon: pedir confirmación
```

Lint, `check:structure` y build en verde antes de dar un cambio por terminado.

## Reglas del proyecto

- Textos, áreas, estados y parámetros en `src/config/`, nunca escritos dentro de los componentes.
- Cuando un área tenga funcionalidad propia, su lógica y componentes van en `src/features/<área>/` y su pantalla deja de usar `pages/Area.jsx`.
- Ninguna carpeta nueva en `src/` sin añadirla a `allowed` en `scripts/check-structure.mjs` y al árbol del README.
- No inventar datos de ejemplo, plazos ni condiciones. Todo plazo lleva su origen (ticket, política del comercio o manual).
- La vigilancia de deseos exige enlace al producto y respeta las condiciones de uso de cada tienda; lo extraído automáticamente siempre es revisable.
- Neon tiene dos ramas: `main` (producción) y `dev`. No escribir en ninguna sin pedirlo. Los datos de demostración solo van en `dev`.
- Secretos solo en `backend/.env.local`, `backend/.env.produccion.local` y Vercel; nunca en el repositorio ni en el chat.
- Permisos en el servidor: toda consulta filtra por el usuario de la sesión. Una tabla nueva se añade a `PERMISOS_APP`; una ruta pública que escriba lleva `limitar()`.
- Una migración aplicada no se edita: se añade otra.
- No cambiar el stack del backend ni añadir dependencias sin preguntar.
- Al añadir o mover un archivo o variable, actualizar el README y `docs/CSS.md` en el mismo cambio.
