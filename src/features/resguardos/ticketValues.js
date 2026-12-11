// Valores vacíos del formulario de ticket. Los valores por defecto salen de states.js;
// el origen de un plazo empieza vacío a propósito para que el usuario lo elija.
import { today, toDayString } from "./deadlines";
import { deadlineTypes, destinations, documentTypes, durationUnits } from "../../config/states";

const newId = () => crypto.randomUUID();

export const emptyArticle = () => ({ id: newId(), name: "", price: "", destination: destinations[0].id });

export const emptyDeadline = () => ({ id: newId(), type: deadlineTypes[0].id, mode: "duration", amount: "", unit: durationUnits[0].id, date: "", source: "" });

export function emptyTicketValues() {
  return { type: documentTypes[0].id, store: "", date: toDayString(today()), total: "", articles: [emptyArticle()], deadlines: [] };
}

// Un plazo está completo con duración o fecha y con su origen: la app no supone plazos.
export const deadlineComplete = deadline =>
  Boolean(deadline.source) && (deadline.mode === "date" ? Boolean(deadline.date) : Number(deadline.amount) > 0);
