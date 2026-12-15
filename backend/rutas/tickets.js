// TICKETS · lista, alta, cambio y borrado, y su documento original. Cada consulta filtra por el usuario
// de la sesión: un ticket de otra cuenta responde igual que uno que no existe (404).
import express, { Router } from "express";
import { Articulo, Documento, Plazo, Ticket } from "../modelos/index.js";
import { sequelize } from "../base/conexion.js";
import { ajustes } from "../config/ajustes.js";
import { limitar } from "../middleware/limitar.js";
import { requiereSesion } from "../middleware/sesion.js";
import { archivoDesdePeticion, enviarArchivo, esUuid, ticketDesdeApi, ticketParaApi } from "../servicios/formato.js";

const router = Router();
router.use("/tickets", requiereSesion);

const conDetalle = [
  { model: Articulo, as: "articulos" },
  { model: Plazo, as: "plazos" },
  { model: Documento, as: "documento", attributes: ["nombre", "mime", "tamano"] }, // Sin los bytes.
];

const noEncontrado = res => res.status(404).json({ ok: false, msg: "Este ticket no existe o se ha eliminado." });

async function propio(req) {
  if (!esUuid(req.params.id)) return null;
  return Ticket.findOne({ where: { id: req.params.id, usuarioId: req.uid } });
}

// Artículos y plazos se sustituyen enteros: el formulario siempre envía la lista completa.
async function guardarDetalle({ ticket, articulos, plazos }, transaction) {
  await Articulo.destroy({ where: { ticketId: ticket.id }, transaction });
  await Plazo.destroy({ where: { ticketId: ticket.id }, transaction });
  if (articulos.length) await Articulo.bulkCreate(articulos, { transaction });
  if (plazos.length) await Plazo.bulkCreate(plazos, { transaction });
}

const leer = id => Ticket.findByPk(id, { include: conDetalle });

router.get("/tickets", async (req, res, next) => {
  try {
    const tickets = await Ticket.findAll({ where: { usuarioId: req.uid }, include: conDetalle, order: [["guardado", "DESC"]] });
    res.json({ ok: true, tickets: tickets.map(ticketParaApi) });
  } catch (error) {
    next(error);
  }
});

router.post("/tickets", limitar("escritura"), async (req, res, next) => {
  try {
    const datos = ticketDesdeApi(req.body, { nuevo: true });
    if (await Ticket.findByPk(datos.ticket.id)) return res.status(409).json({ ok: false, msg: "Ese ticket ya existe." });
    await sequelize.transaction(async transaction => {
      await Ticket.create({ ...datos.ticket, usuarioId: req.uid }, { transaction });
      await guardarDetalle(datos, transaction);
    });
    return res.status(201).json({ ok: true, ticket: ticketParaApi(await leer(datos.ticket.id)) });
  } catch (error) {
    return next(error);
  }
});

router.put("/tickets/:id", limitar("escritura"), async (req, res, next) => {
  try {
    const ticket = await propio(req);
    if (!ticket) return noEncontrado(res);
    const datos = ticketDesdeApi(req.body, { id: ticket.id });
    await sequelize.transaction(async transaction => {
      // El id no cambia nunca: se actualiza el resto.
      const cambios = { ...datos.ticket };
      delete cambios.id;
      await ticket.update(cambios, { transaction });
      await guardarDetalle(datos, transaction);
    });
    return res.json({ ok: true, ticket: ticketParaApi(await leer(ticket.id)) });
  } catch (error) {
    return next(error);
  }
});

router.delete("/tickets/:id", limitar("escritura"), async (req, res, next) => {
  try {
    const ticket = await propio(req);
    if (!ticket) return noEncontrado(res);
    await ticket.destroy(); // Artículos, plazos y documento se borran en cascada.
    return res.json({ ok: true });
  } catch (error) {
    return next(error);
  }
});

// El documento llega como cuerpo binario, con su tipo en Content-Type y el nombre en X-Nombre-Archivo.
const binario = express.raw({ type: () => true, limit: ajustes.archivoMaximoBytes });

router.put("/tickets/:id/documento", limitar("subida"), binario, async (req, res, next) => {
  try {
    const ticket = await propio(req);
    if (!ticket) return noEncontrado(res);
    const archivo = archivoDesdePeticion(req);
    await Documento.upsert({ ticketId: ticket.id, ...archivo });
    return res.json({ ok: true, ticket: ticketParaApi(await leer(ticket.id)) });
  } catch (error) {
    return next(error);
  }
});

router.get("/tickets/:id/documento", async (req, res, next) => {
  try {
    const ticket = await propio(req);
    const documento = ticket && (await Documento.findByPk(ticket.id));
    if (!documento) return noEncontrado(res);
    return enviarArchivo(res, documento);
  } catch (error) {
    return next(error);
  }
});

export default router;
