// AJUSTES DE LA API · sesión, contraseñas y tamaños. Cambia estos valores antes de tocar las rutas.
import { documentRules } from "../../src/config/states.js";

export const ajustes = {
  puertoLocal: 3046, // Puerto de la API en local; Vite le pasa /api (vite.config.js).
  cookie: "ruma_sesion", // Nombre de la cookie de sesión (HttpOnly, SameSite=Strict).
  duracionSesionDias: 30, // Días que dura una sesión sin volver a entrar.
  costeBcrypt: 10, // Coste del hash de contraseñas: 10–12. Más alto, más lento de atacar y de entrar.
  claveMinima: 8, // Longitud mínima de la contraseña.
  claveMaxima: 72, // bcrypt ignora lo que pase de 72 bytes: se rechaza para no dar una falsa seguridad.
  jsonMaximo: "100kb", // Tamaño máximo de un cuerpo JSON (ticket con sus artículos y plazos).
  archivoMaximoBytes: documentRules.maxSizeMb * 1024 * 1024, // Documento o captura; el mismo límite que la app.
  articulosMaximos: 60, // Artículos por ticket.
  plazosMaximos: 10, // Plazos por ticket.
};
