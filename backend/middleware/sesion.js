// Sesión en una cookie HttpOnly con un JWT firmado: el JavaScript de la página no puede leerla.
import jwt from "jsonwebtoken";
import { ajustes } from "../config/ajustes.js";
import { entorno } from "../config/entorno.js";

const SEGUNDOS_DIA = 86400;

function leerCookie(req, nombre) {
  for (const parte of (req.get("cookie") || "").split(";")) {
    const [clave, ...valor] = parte.trim().split("=");
    if (clave === nombre) return decodeURIComponent(valor.join("="));
  }
  return "";
}

export function abrirSesion(res, uid) {
  const segundos = ajustes.duracionSesionDias * SEGUNDOS_DIA;
  const token = jwt.sign({ uid }, entorno.secreto, { expiresIn: segundos, algorithm: "HS256" });
  res.cookie(ajustes.cookie, token, {
    httpOnly: true,
    secure: entorno.produccion,
    sameSite: "strict", // Otra web no puede enviar peticiones con la sesión (CSRF).
    path: "/api",
    maxAge: segundos * 1000,
  });
}

export function cerrarSesion(res) {
  res.clearCookie(ajustes.cookie, { httpOnly: true, secure: entorno.produccion, sameSite: "strict", path: "/api" });
}

// Sin sesión válida responde 401. Con ella deja el id en req.uid.
export function requiereSesion(req, res, next) {
  try {
    const { uid } = jwt.verify(leerCookie(req, ajustes.cookie), entorno.secreto, { algorithms: ["HS256"] });
    if (!Number.isInteger(uid)) throw new Error("Sesión sin usuario");
    req.uid = uid;
    return next();
  } catch {
    return res.status(401).json({ ok: false, msg: "Inicia sesión para continuar." });
  }
}
