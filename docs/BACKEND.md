# Backend, base de datos y seguridad

API Express 5 + Sequelize sobre Postgres (Neon), la misma forma que m4rket. En local escucha en `127.0.0.1:3046` y Vite le pasa `/api`; en Vercel corre como función (`api/index.js`).

## Dónde está cada cosa

| Quiero cambiar… | Archivo |
| --- | --- |
| Puerto local, cookie, duración de la sesión, coste de bcrypt, longitud de contraseña, tamaños máximos | `backend/config/ajustes.js` |
| Límites de uso (peticiones por IP, correo o usuario) | `backend/config/limites.js` |
| Variables de entorno obligatorias | `backend/config/entorno.js`; plantilla en `backend/.env.example` |
| Conexión a la base | `backend/base/conexion.js` |
| Tablas vistas desde la API | `backend/modelos/index.js` |
| Esquema de la base | `database/migraciones/` (una migración aplicada no se edita: se añade otra) |
| Rutas de cuenta, tickets y deseos | `backend/rutas/cuenta.js`, `tickets.js`, `deseos.js` |
| Traducción entre la base y la app, validación de archivos | `backend/servicios/formato.js` |
| Sesión, cabeceras, control de origen y límites | `backend/middleware/` |
| Permisos del usuario `ruma_app` | `PERMISOS_APP` en `scripts/base-datos.mjs` |
| Cuentas y datos de demostración | `database/cuentas-demo.json` y `scripts/generar-semilla.mjs` (escribe `database/semilla.sql`) |
| Cabeceras y CSP de la web publicada | `vercel.json` |
| Llamadas desde la app | `src/app/api.js` |

## Rutas (`/api`)

| Método y ruta | Qué hace | Límite |
| --- | --- | --- |
| `POST /cuenta/registro` | Crea la cuenta y abre sesión | `registro` |
| `POST /cuenta/acceso` | Abre sesión | `acceso` |
| `POST /cuenta/salir` | Cierra sesión | — |
| `GET /cuenta` | Quién soy | — |
| `DELETE /cuenta` | Borra la cuenta y todo lo suyo (pide la contraseña) | `acceso` |
| `GET /tickets` · `POST /tickets` | Lista y alta | `escritura` |
| `PUT /tickets/:id` · `DELETE /tickets/:id` | Cambio y borrado | `escritura` |
| `PUT /tickets/:id/documento` · `GET …` | Sube o descarga el documento original | `subida` |
| `GET /deseos` · `POST /deseos` | Lista y alta | `escritura` |
| `PUT /deseos/:id` · `DELETE /deseos/:id` | Cambio y borrado | `escritura` |
| `PUT /deseos/:id/captura` · `DELETE …` · `GET …` | Captura del deseo | `subida` / `escritura` |

Toda ruta salvo registro, acceso y salir exige sesión. Cada consulta filtra por el usuario de la sesión: el ticket de otra persona responde 404, igual que uno inexistente.

## Seguridad

- **Contraseñas:** bcrypt; el acceso tarda lo mismo exista o no el correo y responde un mensaje genérico.
- **Sesión:** JWT firmado (HS256) en una cookie `HttpOnly`, `SameSite=Strict`, `Path=/api` y `Secure` en Vercel. JavaScript de la página no puede leerla.
- **Peticiones de otra web:** toda escritura con un `Origin` distinto del propio se rechaza (403).
- **Scripts ajenos:** la CSP de `vercel.json` solo admite scripts del propio dominio, sin `eval` ni código en línea; la página no se puede incrustar en otra.
- **Archivos:** se aceptan solo JPEG, PNG, WebP y PDF, comprobando la firma real del archivo, hasta `documentRules.maxSizeMb` (4 MB por el límite de 4,5 MB de Vercel). Se sirven con `nosniff` y caché privada.
- **Base de datos:** la API usa el usuario `ruma_app`, que solo puede leer y escribir filas (en `usuarios` no puede modificar). No puede crear ni borrar tablas. La conexión con privilegios (`DIRECT_URL`) solo la usan los scripts `db:*`.
- **Secretos:** solo en `backend/.env.local`, `backend/.env.produccion.local` (ignorados por git) y en las variables de entorno de Vercel.
- **Despliegues:** `vercel.json` solo publica automáticamente `main`; las demás ramas no despliegan.
- **Dependencias:** `npm audit` avisa de 2 fallos moderados dentro de Sequelize (`uuid` < 14, comprobación de tamaño en `v3/v5/v6` con un búfer propio). La API no usa esas funciones con búfer; se revisará cuando Sequelize lo actualice.

## Comandos

```powershell
npm start                   # API y web juntas (scripts/arrancar.mjs; necesita backend/.env.local)
npm run start:api           # solo la API, con recarga
npm run check:api           # pruebas en una base temporal que se crea y se borra
npm run db:migrar           # migraciones + usuario ruma_app en la base de DIRECT_URL: pedir confirmación
npm run db:semilla          # datos de demostración (se niega si la base es la de producción)
npm run db:produccion       # migraciones en producción (backend/.env.produccion.local): pedir siempre confirmación
npm run db:generar-semilla  # vuelve a escribir database/semilla.sql
```

## Datos de demostración

Solo en la rama `dev` de Neon. Tres cuentas marcadas como demo (`database/cuentas-demo.json`): Lucía (42 tickets, 18 deseos), Pablo (26 y 10) y una vacía. Tiendas y productos genéricos, enlaces `*.example` y un PDF por ticket con el rótulo «DATOS DE DEMOSTRACIÓN». Las fechas son relativas al día en que se carga, para que haya plazos vigentes, próximos y acabados. La contraseña la da `DEMO_PASSWORD`.
