// Comprobación del archivo y creación del borrador que se revisa antes de guardar.
import { documentRules } from "../../config/states";
import { texts } from "../../config/texts";

// Devuelve el mensaje de error o "" si el archivo se admite.
export function validateDocument(file) {
  if (!documentRules.types.includes(file.type)) return texts.escaner.wrongType;
  if (file.size > documentRules.maxSizeMb * 1024 * 1024) return texts.escaner.tooBig(documentRules.maxSizeMb);
  return "";
}

// Borrador = el archivo original sin modificar y un objectURL para mostrarlo.
export function createDraft(file) {
  return {
    file,
    url: URL.createObjectURL(file),
    name: file.name,
    mime: file.type,
    kind: file.type === "application/pdf" ? "pdf" : "image",
  };
}
