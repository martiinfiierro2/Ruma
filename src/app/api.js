// Cliente de la API (/api, mismo origen). La sesión va en una cookie HttpOnly que pone el servidor:
// este archivo nunca ve ni guarda el token.
import { texts } from "../config/texts";

let alCaducar = () => {};

// Error con el estado HTTP: 0 si no hubo respuesta (sin conexión).
function problem(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

// La cuenta registra aquí qué hacer si el servidor responde 401 a mitad de uso (sesión caducada).
export function onSessionExpired(handler) {
  alCaducar = handler;
}

async function leer(respuesta) {
  const datos = (respuesta.headers.get("content-type") || "").includes("json") ? await respuesta.json() : {};
  if (respuesta.ok) return datos;
  if (respuesta.status === 401 && !respuesta.url.includes("/api/cuenta")) alCaducar();
  throw problem(datos.msg || texts.api.failed, respuesta.status);
}

// Petición JSON. `body` se envía como JSON; sin él, sin cuerpo.
export async function request(path, { method = "GET", body } = {}) {
  let respuesta;
  try {
    respuesta = await fetch(`/api${path}`, {
      method,
      credentials: "same-origin",
      headers: body === undefined ? {} : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw problem(texts.api.offline, 0);
  }
  return leer(respuesta);
}

// Sube un archivo tal cual (documento original o captura), con su tipo y su nombre.
export async function upload(path, file) {
  let respuesta;
  try {
    respuesta = await fetch(`/api${path}`, {
      method: "PUT",
      credentials: "same-origin",
      headers: { "Content-Type": file.type, "X-Nombre-Archivo": encodeURIComponent(file.name || "documento") },
      body: file,
    });
  } catch {
    throw problem(texts.api.offline, 0);
  }
  return leer(respuesta);
}
