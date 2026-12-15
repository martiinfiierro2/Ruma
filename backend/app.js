// API DE RUMA · cabeceras, JSON, rutas y respuesta ante errores. Todo cuelga de /api.
// No activa CORS: la app llama a /api desde su mismo origen (Vercel en producción, el proxy de Vite en local).
import express from "express";
import { ajustes } from "./config/ajustes.js";
import { cabeceras, mismoOrigen } from "./middleware/seguridad.js";
import cuenta from "./rutas/cuenta.js";
import tickets from "./rutas/tickets.js";
import deseos from "./rutas/deseos.js";

const app = express();
app.disable("x-powered-by");
// Vercel pone delante su proxy: así req.protocol y req.ip son los del visitante.
app.set("trust proxy", 1);
app.use(cabeceras);
app.use(mismoOrigen);
app.use(express.json({ limit: ajustes.jsonMaximo }));

app.use("/api", cuenta, tickets, deseos);

app.use((req, res) => res.status(404).json({ ok: false, msg: "Ruta no encontrada." }));

// Express identifica el gestor de errores por sus cuatro parámetros.
// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (res.headersSent) return;
  if (error.publico) return res.status(400).json({ ok: false, msg: error.publico });
  if (error.type === "entity.too.large") return res.status(413).json({ ok: false, msg: "El archivo o los datos son demasiado grandes." });
  if (error.type === "entity.parse.failed") return res.status(400).json({ ok: false, msg: "Petición no válida." });
  console.error(error);
  res.status(500).json({ ok: false, msg: "Error interno. Vuelve a probar en un momento." });
});

export default app;
