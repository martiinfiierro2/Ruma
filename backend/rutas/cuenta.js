// CUENTA · registro, acceso, salir, quién soy y borrar la cuenta.
import { Router } from "express";
import bcrypt from "bcryptjs";
import { Usuario } from "../modelos/index.js";
import { ajustes } from "../config/ajustes.js";
import { limitar } from "../middleware/limitar.js";
import { abrirSesion, cerrarSesion, requiereSesion } from "../middleware/sesion.js";
import { ErrorDatos } from "../servicios/formato.js";
import { sequelize } from "../base/conexion.js";

const router = Router();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Hash de una contraseña cualquiera: si el correo no existe se compara igual, y la respuesta tarda lo mismo.
const HASH_FALSO = bcrypt.hashSync("ruma-sin-cuenta", ajustes.costeBcrypt);

const perfil = usuario => ({ id: usuario.id, name: usuario.nombre, email: usuario.email, demo: usuario.demo });

function credenciales(cuerpo) {
  const email = String(cuerpo?.email || "").trim().toLowerCase();
  const clave = String(cuerpo?.password || "");
  if (!EMAIL.test(email) || email.length > 254) throw new ErrorDatos("Escribe un correo válido.");
  if (clave.length < ajustes.claveMinima) throw new ErrorDatos(`La contraseña necesita al menos ${ajustes.claveMinima} caracteres.`);
  if (Buffer.byteLength(clave) > ajustes.claveMaxima) throw new ErrorDatos(`La contraseña puede tener como máximo ${ajustes.claveMaxima} caracteres.`);
  return { email, clave };
}

const buscarPorCorreo = email => Usuario.findOne({ where: sequelize.where(sequelize.fn("LOWER", sequelize.col("email")), email) });

router.post("/cuenta/registro", limitar("registro"), async (req, res, next) => {
  try {
    const { email, clave } = credenciales(req.body);
    const nombre = String(req.body?.name || "").trim();
    if (!nombre || nombre.length > 80) throw new ErrorDatos("Escribe tu nombre (máximo 80 caracteres).");
    if (await buscarPorCorreo(email)) throw new ErrorDatos("Ya hay una cuenta con ese correo.");
    // Las cuentas creadas desde la app nunca son de ejemplo.
    const usuario = await Usuario.create({ nombre, email, pwd: await bcrypt.hash(clave, ajustes.costeBcrypt), demo: false });
    abrirSesion(res, usuario.id);
    return res.status(201).json({ ok: true, user: perfil(usuario) });
  } catch (error) {
    return next(error);
  }
});

router.post("/cuenta/acceso", limitar("acceso"), async (req, res, next) => {
  try {
    const { email, clave } = credenciales(req.body);
    const usuario = await buscarPorCorreo(email);
    const valida = await bcrypt.compare(clave, usuario?.pwd || HASH_FALSO);
    // El mismo mensaje con correo o contraseña incorrectos: no se revela qué correos tienen cuenta.
    if (!usuario || !valida) return res.status(401).json({ ok: false, msg: "Correo o contraseña incorrectos." });
    abrirSesion(res, usuario.id);
    return res.json({ ok: true, user: perfil(usuario) });
  } catch (error) {
    return next(error);
  }
});

router.post("/cuenta/salir", (req, res) => {
  cerrarSesion(res);
  res.json({ ok: true });
});

router.get("/cuenta", requiereSesion, async (req, res, next) => {
  try {
    const usuario = await Usuario.findByPk(req.uid);
    if (!usuario) {
      cerrarSesion(res);
      return res.status(401).json({ ok: false, msg: "La cuenta ya no existe." });
    }
    return res.json({ ok: true, user: perfil(usuario) });
  } catch (error) {
    return next(error);
  }
});

// Borra la cuenta y, en cascada, sus tickets, documentos y deseos. Pide la contraseña otra vez.
router.delete("/cuenta", requiereSesion, limitar("acceso"), async (req, res, next) => {
  try {
    const usuario = await Usuario.findByPk(req.uid);
    if (!usuario || !(await bcrypt.compare(String(req.body?.password || ""), usuario.pwd))) {
      return res.status(401).json({ ok: false, msg: "La contraseña no es correcta." });
    }
    await usuario.destroy();
    cerrarSesion(res);
    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
});

export default router;
