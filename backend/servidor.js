// API en local: `npm run start:api`. En Vercel la sirve api/index.js.
import app from "./app.js";
import { ajustes } from "./config/ajustes.js";

// Solo escucha en el propio ordenador: no se expone a la red local.
app.listen(ajustes.puertoLocal, "127.0.0.1", () => {
  console.log(`API de Ruma en http://127.0.0.1:${ajustes.puertoLocal}/api`);
});
