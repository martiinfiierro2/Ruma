// En local lee backend/.env.local; en Vercel los valores vienen del panel. Después comprueba lo imprescindible.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const archivo = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
if (!process.env.VERCEL && fs.existsSync(archivo)) process.loadEnvFile(archivo);

const LONGITUD_MINIMA_SECRETO = 32;

// Con una clave corta o de ejemplo, cualquiera podría fabricar una sesión.
if ((process.env.JWT_SECRETA || "").length < LONGITUD_MINIMA_SECRETO) {
  throw new Error(`JWT_SECRETA debe tener al menos ${LONGITUD_MINIMA_SECRETO} caracteres. Revisa backend/.env.local.`);
}
if (!process.env.DATABASE_URL) throw new Error("Falta DATABASE_URL, la dirección de Postgres. Revisa backend/.env.local.");

export const entorno = {
  secreto: process.env.JWT_SECRETA,
  baseDatos: process.env.DATABASE_URL,
  // En Vercel siempre es HTTPS; en local (http://127.0.0.1) la cookie no puede llevar Secure.
  produccion: Boolean(process.env.VERCEL),
};
