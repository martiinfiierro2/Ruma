// Base de datos de Ruma en Neon. Escribe en la base de DIRECT_URL (backend/.env.local): pide OK antes de usarlo.
//   npm run db:migrar      aplica las migraciones pendientes y deja listo el usuario limitado ruma_app
//   npm run db:semilla     carga las cuentas y datos de demostración (solo dev)
//   npm run db:produccion  prepara la base publicada con backend/.env.produccion.local, sin datos de ejemplo
//   npm run check:api      prueba la API en una base temporal, que borra al terminar
import fs from "node:fs";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import pg from "pg";
import bcrypt from "bcryptjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ENV_LOCAL = path.join(raiz, "backend/.env.local");
const ENV_PRODUCCION = path.join(raiz, "backend/.env.produccion.local");
const leerEnv = archivo => (fs.existsSync(archivo) ? parseEnv(fs.readFileSync(archivo, "utf8")) : {});
const local = leerEnv(ENV_LOCAL);

const BASE_PRUEBAS = "ruma_pruebas";
const USUARIO_PRUEBAS = "ruma_pruebas_app";
const TABLAS = ["usuarios", "tickets", "articulos", "plazos", "documentos", "deseos", "capturas"];

// Lo único que puede hacer la app publicada. Al añadir una tabla que use la API, hay que sumarla aquí.
const USUARIO_APP = "ruma_app";
const PERMISOS_APP = {
  usuarios: "SELECT, INSERT, DELETE", // DELETE: borrar la propia cuenta. Nunca UPDATE de otra.
  tickets: "SELECT, INSERT, UPDATE, DELETE",
  articulos: "SELECT, INSERT, UPDATE, DELETE",
  plazos: "SELECT, INSERT, UPDATE, DELETE",
  documentos: "SELECT, INSERT, UPDATE, DELETE",
  deseos: "SELECT, INSERT, UPDATE, DELETE",
  capturas: "SELECT, INSERT, UPDATE, DELETE",
  limites_uso: "SELECT, INSERT, UPDATE, DELETE",
};
const CLAVE_DEMO_MINIMA = 12;

// Las migraciones necesitan la conexión directa: el agrupador (-pooler) no garantiza una misma sesión.
function direccion(texto, base) {
  if (!texto) throw new Error("Falta DIRECT_URL en backend/.env.local.");
  const url = new URL(texto);
  url.hostname = url.hostname.replace("-pooler", "");
  if (base) url.pathname = "/" + base;
  url.searchParams.set("sslmode", "verify-full"); // Cifra y comprueba el certificado del servidor.
  return url;
}

async function conectado(url, tarea) {
  const cliente = new pg.Client({ connectionString: url.href });
  await cliente.connect();
  console.log(`Conectado a ${url.hostname.split(".")[0]}, base ${url.pathname.slice(1)}`);
  try {
    return await tarea(cliente);
  } finally {
    await cliente.end();
  }
}

// Todo o nada: si algo falla a medias, la base se queda como estaba.
async function enTransaccion(cliente, tarea) {
  await cliente.query("BEGIN");
  try {
    await tarea();
    await cliente.query("COMMIT");
  } catch (error) {
    await cliente.query("ROLLBACK");
    throw error;
  }
}

async function migrar(cliente) {
  await cliente.query("CREATE TABLE IF NOT EXISTS migraciones (nombre VARCHAR(255) PRIMARY KEY, aplicada TIMESTAMPTZ NOT NULL DEFAULT NOW())");
  const aplicadas = new Set((await cliente.query("SELECT nombre FROM migraciones")).rows.map(fila => fila.nombre));
  const carpeta = path.join(raiz, "database/migraciones");
  const pendientes = fs.readdirSync(carpeta).filter(f => f.endsWith(".sql") && !aplicadas.has(f)).sort();
  for (const archivo of pendientes) {
    await enTransaccion(cliente, async () => {
      await cliente.query(fs.readFileSync(path.join(carpeta, archivo), "utf8"));
      await cliente.query("INSERT INTO migraciones (nombre) VALUES ($1)", [archivo]);
    });
    console.log("Aplicada " + archivo);
  }
  if (!pendientes.length) console.log("No hay migraciones pendientes.");
}

async function mostrarRecuentos(cliente) {
  for (const tabla of TABLAS) {
    const { rows } = await cliente.query(`SELECT COUNT(*) AS total FROM ${tabla}`);
    console.log(`  ${tabla}: ${rows[0].total}`);
  }
}

// Un usuario de Postgres creado con SQL nace sin permisos; los que se crean en la web de Neon tienen casi todos.
async function darPermisos(cliente, usuario, clave) {
  const existe = (await cliente.query("SELECT 1 FROM pg_roles WHERE rolname = $1", [usuario])).rowCount > 0;
  // CREATE ROLE no admite parámetros; la clave es hexadecimal y la genera este archivo.
  if (clave) await cliente.query(`${existe ? "ALTER" : "CREATE"} ROLE ${usuario} LOGIN PASSWORD '${clave}'`);
  await cliente.query(`REVOKE ALL ON ALL TABLES IN SCHEMA public FROM ${usuario}`);
  await cliente.query(`GRANT USAGE ON SCHEMA public TO ${usuario}`);
  for (const [tabla, permisos] of Object.entries(PERMISOS_APP)) await cliente.query(`GRANT ${permisos} ON ${tabla} TO ${usuario}`);
}

function conUsuario(url, usuario, clave) {
  const nueva = new URL(url);
  nueva.username = usuario;
  nueva.password = clave;
  return nueva;
}

// La dirección con «-pooler» es la misma, con ese añadido tras el nombre del servidor.
function conAgrupador(url) {
  const nueva = new URL(url);
  if (!nueva.hostname.includes("-pooler")) nueva.hostname = nueva.hostname.replace(".", "-pooler.");
  return nueva;
}

// Migra, da permisos a ruma_app y escribe en el archivo de entorno lo que falte. Las claves nunca salen por pantalla.
// Rellena la línea vacía que trae la plantilla (.env.example); si no existe, la añade al final.
function escribirVariables(archivoEnv, valores) {
  const lineas = fs.readFileSync(archivoEnv, "utf8").split(/\r?\n/);
  for (const [nombre, valor] of Object.entries(valores)) {
    const vacia = lineas.findIndex(linea => linea.trim() === nombre + "=");
    if (vacia >= 0) lineas[vacia] = `${nombre}=${valor}`;
    else lineas.splice(lineas.at(-1) === "" ? -1 : lineas.length, 0, `${nombre}=${valor}`);
  }
  fs.writeFileSync(archivoEnv, lineas.join("\n"));
}

async function prepararBase(archivoEnv) {
  const env = leerEnv(archivoEnv);
  const url = direccion(env.DIRECT_URL);
  const clave = env.DATABASE_URL ? null : randomBytes(32).toString("hex");
  await conectado(url, async cliente => {
    await migrar(cliente);
    await enTransaccion(cliente, () => darPermisos(cliente, USUARIO_APP, clave));
    await mostrarRecuentos(cliente);
  });
  const nuevas = {};
  if (clave) nuevas.DATABASE_URL = conAgrupador(conUsuario(url, USUARIO_APP, clave)).href;
  if (!env.JWT_SECRETA) nuevas.JWT_SECRETA = randomBytes(48).toString("base64url");
  escribirVariables(archivoEnv, nuevas);

  const { DATABASE_URL } = leerEnv(archivoEnv);
  await conectado(new URL(DATABASE_URL), async cliente => {
    const { rows } = await cliente.query("SELECT current_user AS usuario");
    console.log(`La API entrará como ${rows[0].usuario}.`);
    const negado = await cliente.query("DROP TABLE tickets").then(() => false, error => error.code === "42501");
    if (!negado) throw new Error("El usuario de la API puede borrar tablas: revisa sus permisos.");
    console.log("Comprobado: no puede cambiar la estructura de la base.");
  });
}

const servidor = texto => new URL(texto).hostname.replace("-pooler", "");

// La semilla tiene contraseñas conocidas por quien tenga .env.local: nunca debe llegar a producción.
function comprobarNoEsProduccion(directUrl) {
  const produccion = leerEnv(ENV_PRODUCCION).DIRECT_URL;
  if (produccion && servidor(produccion) === servidor(directUrl)) {
    throw new Error("DIRECT_URL de backend/.env.local apunta a producción. La semilla solo va en la rama dev de Neon.");
  }
}

async function sembrar(cliente, claveDemo) {
  if ((claveDemo || "").length < CLAVE_DEMO_MINIMA) throw new Error(`DEMO_PASSWORD debe tener al menos ${CLAVE_DEMO_MINIMA} caracteres. Revisa backend/.env.local.`);
  const { cuentas } = JSON.parse(fs.readFileSync(path.join(raiz, "database/cuentas-demo.json"), "utf8"));
  await enTransaccion(cliente, async () => {
    const pwd = await bcrypt.hash(claveDemo, 10);
    for (const cuenta of cuentas) {
      await cliente.query(
        `INSERT INTO usuarios (nombre, email, pwd, demo) SELECT $1::text, $2::text, $3::text, TRUE
         WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE LOWER(email) = LOWER($2::text))`,
        [cuenta.nombre, cuenta.email, pwd],
      );
    }
    await cliente.query(fs.readFileSync(path.join(raiz, "database/semilla.sql"), "utf8"));
  });
  await mostrarRecuentos(cliente);
}

async function probar() {
  const administrar = sql => conectado(direccion(local.DIRECT_URL), cliente => cliente.query(sql));
  const borrarBase = `DROP DATABASE IF EXISTS ${BASE_PRUEBAS} WITH (FORCE)`;
  const borrarUsuario = `DROP ROLE IF EXISTS ${USUARIO_PRUEBAS}`; // Después de la base, que es donde tiene permisos.
  await administrar(borrarBase);
  await administrar(borrarUsuario);
  await administrar(`CREATE DATABASE ${BASE_PRUEBAS}`);
  try {
    const url = direccion(local.DIRECT_URL, BASE_PRUEBAS);
    const claveDemo = randomBytes(16).toString("hex");
    await conectado(url, async cliente => {
      await migrar(cliente);
      await sembrar(cliente, claveDemo);
      await sembrar(cliente, claveDemo); // Dos veces: la semilla no debe duplicar nada.
    });
    const clave = randomBytes(32).toString("hex");
    await conectado(url, cliente => darPermisos(cliente, USUARIO_PRUEBAS, clave));
    const env = {
      ...process.env,
      DATABASE_URL: conUsuario(url, USUARIO_PRUEBAS, clave).href,
      JWT_SECRETA: randomBytes(48).toString("base64url"),
      RUMA_CLAVE_DEMO: claveDemo,
    };
    const resultado = spawnSync(process.execPath, ["--test", "backend/pruebas/*.test.js"], { cwd: raiz, stdio: "inherit", env });
    process.exitCode = resultado.status ?? 1;
  } finally {
    await administrar(borrarBase);
    await administrar(borrarUsuario);
  }
}

const acciones = {
  migrar: () => prepararBase(ENV_LOCAL),
  semilla: () => {
    comprobarNoEsProduccion(local.DIRECT_URL);
    return conectado(direccion(local.DIRECT_URL), cliente => sembrar(cliente, local.DEMO_PASSWORD));
  },
  produccion: () => {
    const produccion = leerEnv(ENV_PRODUCCION).DIRECT_URL;
    if (!produccion) throw new Error("Falta DIRECT_URL en backend/.env.produccion.local.");
    if (local.DIRECT_URL && servidor(produccion) === servidor(local.DIRECT_URL)) {
      throw new Error("La dirección de producción es la misma que la de desarrollo. Copia la de la rama main de Neon.");
    }
    return prepararBase(ENV_PRODUCCION);
  },
  probar,
};

const accion = acciones[process.argv[2]];
if (!accion) {
  console.error("Uso: node scripts/base-datos.mjs migrar | semilla | produccion | probar");
  process.exitCode = 1;
} else {
  Promise.resolve()
    .then(accion)
    .catch(error => {
      console.error("No se ha podido completar: " + error.message);
      process.exitCode = 1;
    });
}
