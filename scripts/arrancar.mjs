// ARRANCAR · `npm start` levanta la API y la web a la vez, con un solo Ctrl+C para cerrar las dos.
// Hace lo que haría `concurrently`, sin añadir esa dependencia. Para arrancar solo una parte:
// `npm run start:api` o `npm run start:web`.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Se lanzan con el mismo Node, sin shell, para que en Windows se cierren de verdad al salir.
const servicios = [
  { nombre: "api", argumentos: ["--watch", "backend/servidor.js"] },
  { nombre: "web", argumentos: [path.join("node_modules", "vite", "bin", "vite.js")] },
];

if (!existsSync(path.join(raiz, "backend/.env.local"))) {
  console.error("Falta backend/.env.local: cópialo de backend/.env.example y rellénalo (ver docs/BACKEND.md).");
  process.exit(1);
}

const procesos = servicios.map(({ nombre, argumentos }) => {
  const proceso = spawn(process.execPath, argumentos, { cwd: raiz, stdio: ["ignore", "pipe", "pipe"] });
  const prefijo = `[${nombre}] `;
  const reenviar = (destino) => (trozo) => {
    for (const linea of trozo.toString().split(/\r?\n/)) if (linea) destino.write(prefijo + linea + "\n");
  };
  proceso.stdout.on("data", reenviar(process.stdout));
  proceso.stderr.on("data", reenviar(process.stderr));
  // Si una parte se cae, se cierra la otra: media app arrancada solo confunde.
  proceso.on("exit", (codigo) => {
    console.log(`${prefijo}terminó (${codigo ?? "cerrado"})`);
    cerrar(codigo ?? 0);
  });
  return proceso;
});

let cerrando = false;
function cerrar(codigo) {
  if (cerrando) return;
  cerrando = true;
  for (const proceso of procesos) if (proceso.exitCode === null) proceso.kill();
  process.exitCode = codigo;
}

process.on("SIGINT", () => cerrar(0));
process.on("SIGTERM", () => cerrar(0));
