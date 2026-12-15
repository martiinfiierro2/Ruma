// CONEXIÓN A POSTGRES (NEON) · usa DATABASE_URL, la dirección con «-pooler» y el usuario ruma_app.
import { Sequelize } from "sequelize";
import pg from "pg";
import { entorno } from "../config/entorno.js";

// Cada función de Vercel abre su propio grupo: uno pequeño evita agotar las conexiones de Neon.
const CONEXIONES_MAXIMAS = 5;
const ESPERA_CONEXION_MS = 20000; // Margen para que Neon despierte tras un rato sin uso.
const CIERRE_INACTIVA_MS = 10000;

const url = new URL(entorno.baseDatos);
url.search = ""; // El cifrado se define abajo, de forma explícita.
const local = ["localhost", "127.0.0.1"].includes(url.hostname);

export const sequelize = new Sequelize(url.href, {
  dialect: "postgres",
  dialectModule: pg, // Vercel solo incluye en la función los módulos que ve importados.
  dialectOptions: local ? {} : { ssl: { rejectUnauthorized: true } },
  logging: false, // Las consultas incluyen correos y contraseñas cifradas.
  pool: { max: CONEXIONES_MAXIMAS, min: 0, acquire: ESPERA_CONEXION_MS, idle: CIERRE_INACTIVA_MS },
});
