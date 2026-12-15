// DESEOS · lista, alta, cambio y borrado, y su captura opcional. Siempre filtrado por el usuario de la sesión.
import express, { Router } from "express";
import { Captura, Deseo } from "../modelos/index.js";
import { ajustes } from "../config/ajustes.js";
import { limitar } from "../middleware/limitar.js";
import { requiereSesion } from "../middleware/sesion.js";
import { archivoDesdePeticion, deseoDesdeApi, deseoParaApi, enviarArchivo, esUuid } from "../servicios/formato.js";
import { documentRules } from "../../src/config/states.js";

const router = Router();
router.use("/deseos", requiereSesion);

const conCaptura = [{ model: Captura, as: "captura", attributes: ["nombre", "mime", "tamano"] }];
const TIPOS_CAPTURA = documentRules.types.filter(tipo => tipo.startsWith("image/"));
const noEncontrado = res => res.status(404).json({ ok: false, msg: "Este deseo no existe o se ha eliminado." });

async function propio(req) {
  if (!esUuid(req.params.id)) return null;
  return Deseo.findOne({ where: { id: req.params.id, usuarioId: req.uid } });
}

const leer = id => Deseo.findByPk(id, { include: conCaptura });

router.get("/deseos", async (req, res, next) => {
  try {
    const deseos = await Deseo.findAll({ where: { usuarioId: req.uid }, include: conCaptura, order: [["guardado", "DESC"]] });
    res.json({ ok: true, wishes: deseos.map(deseoParaApi) });
  } catch (error) {
    next(error);
  }
});

router.post("/deseos", limitar("escritura"), async (req, res, next) => {
  try {
    const datos = deseoDesdeApi(req.body, { nuevo: true });
    if (await Deseo.findByPk(datos.id)) return res.status(409).json({ ok: false, msg: "Ese deseo ya existe." });
    await Deseo.create({ ...datos, usuarioId: req.uid });
    return res.status(201).json({ ok: true, wish: deseoParaApi(await leer(datos.id)) });
  } catch (error) {
    return next(error);
  }
});

router.put("/deseos/:id", limitar("escritura"), async (req, res, next) => {
  try {
    const deseo = await propio(req);
    if (!deseo) return noEncontrado(res);
    const { id, ...cambios } = deseoDesdeApi(req.body, { id: deseo.id });
    await deseo.update(cambios);
    return res.json({ ok: true, wish: deseoParaApi(await leer(id)) });
  } catch (error) {
    return next(error);
  }
});

router.delete("/deseos/:id", limitar("escritura"), async (req, res, next) => {
  try {
    const deseo = await propio(req);
    if (!deseo) return noEncontrado(res);
    await deseo.destroy();
    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
});

const binario = express.raw({ type: () => true, limit: ajustes.archivoMaximoBytes });

router.put("/deseos/:id/captura", limitar("subida"), binario, async (req, res, next) => {
  try {
    const deseo = await propio(req);
    if (!deseo) return noEncontrado(res);
    await Captura.upsert({ deseoId: deseo.id, ...archivoDesdePeticion(req, TIPOS_CAPTURA) });
    return res.json({ ok: true, wish: deseoParaApi(await leer(deseo.id)) });
  } catch (error) {
    return next(error);
  }
});

router.delete("/deseos/:id/captura", limitar("escritura"), async (req, res, next) => {
  try {
    const deseo = await propio(req);
    if (!deseo) return noEncontrado(res);
    await Captura.destroy({ where: { deseoId: deseo.id } });
    return res.json({ ok: true, wish: deseoParaApi(await leer(deseo.id)) });
  } catch (error) {
    return next(error);
  }
});

router.get("/deseos/:id/captura", async (req, res, next) => {
  try {
    const deseo = await propio(req);
    const captura = deseo && (await Captura.findByPk(deseo.id));
    if (!captura) return noEncontrado(res);
    return enviarArchivo(res, captura);
  } catch (error) {
    return next(error);
  }
});

export default router;
