// Reglas de los datos de un deseo: enlace válido, tienda sacada del enlace, captura e importes.
import { documentRules } from "../../config/states";
import { texts } from "../../config/texts";

const t = texts.formularioDeseo;
const imageTypes = documentRules.types.filter(type => type.startsWith("image/"));

// Solo http y https: un enlace «javascript:» no puede llegar a un href.
export function safeUrl(value) {
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.href : "";
  } catch {
    return "";
  }
}

// «https://www.tienda.es/p/123» → «tienda.es». Es una propuesta: el formulario deja corregirla.
export function storeFromUrl(value) {
  const url = safeUrl(value);
  return url ? new URL(url).hostname.replace(/^www\./, "") : "";
}

export const captureTypes = imageTypes.join(",");

export function validateCapture(file) {
  if (!imageTypes.includes(file.type)) return t.wrongType;
  if (file.size > documentRules.maxSizeMb * 1024 * 1024) return t.tooBig(documentRules.maxSizeMb);
  return "";
}

// Importe escrito con coma o punto; null si no es un número.
export function amount(value) {
  if (value === "" || value === null || value === undefined) return null;
  const number = Number(String(value).replace(",", "."));
  return Number.isFinite(number) ? number : null;
}

export const emptyDeseo = () => ({ url: "", name: "", store: "", price: "", targetPrice: "", capture: null });
