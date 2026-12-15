// Comprobación de lo que envía la app y conversión entre la forma de la API (la de la app) y la de la base.
// Los valores admitidos salen de src/config/states.js: la app y la API usan la misma lista.
import { deadlineSources, deadlineTypes, destinations, documentRules, durationUnits, documentTypes } from "../../src/config/states.js";
import { ajustes } from "../config/ajustes.js";

export class ErrorDatos extends Error {
  constructor(msg) {
    super(msg);
    this.status = 400;
    this.publico = msg; // Se puede enseñar al usuario: no contiene datos internos.
  }
}

const ids = lista => new Set(lista.map(item => item.id));
const TIPOS = ids(documentTypes);
const DESTINOS = ids(destinations);
const TIPOS_PLAZO = ids(deadlineTypes);
const ORIGENES = ids(deadlineSources);
const UNIDADES = ids(durationUnits);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DIA = /^\d{4}-\d{2}-\d{2}$/;

const exigir = (condicion, msg) => {
  if (!condicion) throw new ErrorDatos(msg);
};

export const esUuid = valor => typeof valor === "string" && UUID.test(valor);

function texto(valor, campo, maximo, { opcional = false } = {}) {
  const limpio = typeof valor === "string" ? valor.trim() : "";
  exigir(opcional || limpio, `Falta ${campo}.`);
  exigir(limpio.length <= maximo, `${campo} es demasiado largo.`);
  return limpio;
}

function dia(valor, campo) {
  exigir(typeof valor === "string" && DIA.test(valor) && !Number.isNaN(Date.parse(valor)), `${campo} no es una fecha válida.`);
  return valor;
}

// «12,50», «12.50» o «» (sin importe). Se guarda como número con dos decimales.
function importe(valor, campo) {
  if (valor === "" || valor === null || valor === undefined) return null;
  const numero = Number(String(valor).replace(",", "."));
  exigir(Number.isFinite(numero) && numero >= 0 && numero < 1e8, `${campo} no es un importe válido.`);
  return Math.round(numero * 100) / 100;
}

const importeApi = valor => (valor === null || valor === undefined ? "" : String(Number(valor)));

function recuadro(valor) {
  if (valor === null || valor === undefined) return null;
  const { x, y, w, h } = valor;
  const dentro = [x, y, w, h].every(n => typeof n === "number" && n >= 0 && n <= 1);
  exigir(dentro && x + w <= 1.0001 && y + h <= 1.0001 && w > 0 && h > 0, "El recuadro del código de barras no es válido.");
  return { x, y, w, h };
}

// Ticket de la app → filas de la base. `ticketId` se usa para artículos y plazos.
export function ticketDesdeApi(cuerpo, { id, nuevo }) {
  exigir(cuerpo && typeof cuerpo === "object", "Faltan los datos del ticket.");
  if (nuevo) exigir(esUuid(cuerpo.id), "El ticket necesita un id válido.");
  const tipo = cuerpo.type;
  exigir(TIPOS.has(tipo), "Tipo de documento no válido.");
  const conImportes = documentTypes.find(item => item.id === tipo).amounts;
  const articulos = Array.isArray(cuerpo.articles) ? cuerpo.articles : [];
  const plazos = Array.isArray(cuerpo.deadlines) ? cuerpo.deadlines : [];
  exigir(articulos.length <= ajustes.articulosMaximos, "Demasiados artículos.");
  exigir(plazos.length <= ajustes.plazosMaximos, "Demasiados plazos.");
  const ticketId = nuevo ? cuerpo.id : id;

  return {
    ticket: {
      id: ticketId,
      tipo,
      tienda: texto(cuerpo.store, "la tienda", 120),
      fecha: dia(cuerpo.date, "La fecha de compra"),
      total: conImportes ? importe(cuerpo.total, "El total") : null,
      codigoBarras: recuadro(cuerpo.barcode),
    },
    articulos: articulos.map((articulo, posicion) => {
      exigir(esUuid(articulo?.id), "Un artículo no tiene un id válido.");
      exigir(DESTINOS.has(articulo.destination), "Destino de artículo no válido.");
      return {
        id: articulo.id,
        ticketId,
        posicion,
        nombre: texto(articulo.name, "el nombre del artículo", 160),
        precio: conImportes ? importe(articulo.price, "El precio") : null,
        destino: articulo.destination,
      };
    }),
    plazos: plazos.map((plazo, posicion) => {
      exigir(esUuid(plazo?.id), "Un plazo no tiene un id válido.");
      exigir(TIPOS_PLAZO.has(plazo.type), "Tipo de plazo no válido.");
      exigir(ORIGENES.has(plazo.source), "Cada plazo necesita su origen.");
      const porFecha = plazo.mode === "date";
      exigir(porFecha || plazo.mode === "duration", "Modo de plazo no válido.");
      const cantidad = Number(plazo.amount);
      if (!porFecha) exigir(Number.isInteger(cantidad) && cantidad > 0 && cantidad < 1000 && UNIDADES.has(plazo.unit), "La duración del plazo no es válida.");
      return {
        id: plazo.id,
        ticketId,
        posicion,
        tipo: plazo.type,
        modo: plazo.mode,
        cantidad: porFecha ? null : cantidad,
        unidad: porFecha ? null : plazo.unit,
        fecha: porFecha ? dia(plazo.date, "La fecha límite") : null,
        origen: plazo.source,
      };
    }),
  };
}

// Filas de la base → ticket de la app. El documento se pide aparte, por su URL.
export function ticketParaApi(ticket) {
  const orden = (a, b) => a.posicion - b.posicion;
  const documento = ticket.documento;
  return {
    id: ticket.id,
    type: ticket.tipo,
    store: ticket.tienda,
    date: ticket.fecha,
    total: importeApi(ticket.total),
    barcode: ticket.codigoBarras ?? null,
    savedAt: new Date(ticket.guardado).getTime(),
    articles: [...(ticket.articulos || [])].sort(orden).map(a => ({ id: a.id, name: a.nombre, price: importeApi(a.precio), destination: a.destino })),
    deadlines: [...(ticket.plazos || [])].sort(orden).map(p => ({
      id: p.id,
      type: p.tipo,
      mode: p.modo,
      amount: p.cantidad ? String(p.cantidad) : "",
      unit: p.unidad || durationUnits[0].id,
      date: p.fecha || "",
      source: p.origen,
    })),
    document: documento
      ? { url: `/api/tickets/${ticket.id}/documento`, name: documento.nombre, mime: documento.mime, kind: documento.mime === "application/pdf" ? "pdf" : "image" }
      : null,
  };
}

// Solo http y https: un enlace «javascript:» nunca llega a un href.
function enlace(valor) {
  const limpio = texto(valor, "el enlace", 2000);
  exigir(URL.canParse(limpio), "El enlace no es válido.");
  const url = new URL(limpio);
  exigir(url.protocol === "http:" || url.protocol === "https:", "El enlace debe empezar por http:// o https://.");
  return url.href;
}

export function deseoDesdeApi(cuerpo, { id, nuevo }) {
  exigir(cuerpo && typeof cuerpo === "object", "Faltan los datos del deseo.");
  if (nuevo) exigir(esUuid(cuerpo.id), "El deseo necesita un id válido.");
  const url = enlace(cuerpo.url);
  return {
    id: nuevo ? cuerpo.id : id,
    url,
    nombre: texto(cuerpo.name, "el nombre del producto", 160),
    tienda: texto(cuerpo.store, "la tienda", 120, { opcional: true }) || new URL(url).hostname.replace(/^www\./, ""),
    precio: importe(cuerpo.price, "El precio"),
    precioObjetivo: importe(cuerpo.targetPrice, "Tu precio"),
  };
}

export function deseoParaApi(deseo) {
  const captura = deseo.captura;
  return {
    id: deseo.id,
    url: deseo.url,
    name: deseo.nombre,
    store: deseo.tienda,
    price: importeApi(deseo.precio),
    targetPrice: importeApi(deseo.precioObjetivo),
    savedAt: new Date(deseo.guardado).getTime(),
    capture: captura ? { url: `/api/deseos/${deseo.id}/captura`, name: captura.nombre, mime: captura.mime } : null,
  };
}

// Los primeros bytes dicen qué es el archivo de verdad: no basta con el Content-Type que envía el navegador.
const FIRMAS = {
  "image/jpeg": datos => datos[0] === 0xff && datos[1] === 0xd8 && datos[2] === 0xff,
  "image/png": datos => datos.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": datos => datos.subarray(0, 4).toString("latin1") === "RIFF" && datos.subarray(8, 12).toString("latin1") === "WEBP",
  "application/pdf": datos => datos.subarray(0, 5).toString("latin1") === "%PDF-",
};

// Archivo subido (cuerpo binario) → fila. `tipos` limita los admitidos (las capturas solo son imágenes).
export function archivoDesdePeticion(req, tipos = documentRules.types) {
  const mime = (req.get("content-type") || "").split(";")[0].trim().toLowerCase();
  exigir(tipos.includes(mime), "Ese archivo no se admite.");
  const datos = req.body;
  exigir(Buffer.isBuffer(datos) && datos.length > 0, "El archivo está vacío.");
  exigir(datos.length <= ajustes.archivoMaximoBytes, `El archivo pasa de ${documentRules.maxSizeMb} MB.`);
  exigir(FIRMAS[mime](datos), "El archivo no es lo que dice ser.");
  let crudo = req.get("x-nombre-archivo") || "documento";
  try {
    crudo = decodeURIComponent(crudo);
  } catch {
    crudo = "documento";
  }
  const nombre = texto(crudo, "el nombre del archivo", 160);
  return { nombre, mime, tamano: datos.length, datos };
}

// Cabeceras para servir un documento: se abre en el navegador, pero nunca como página.
export function enviarArchivo(res, archivo) {
  const nombre = encodeURIComponent(archivo.nombre);
  res.set({
    "Content-Type": archivo.mime,
    "Content-Length": String(archivo.tamano),
    "Content-Disposition": `inline; filename*=UTF-8''${nombre}`,
    "Cache-Control": "private, max-age=3600",
  });
  res.end(archivo.datos);
}
