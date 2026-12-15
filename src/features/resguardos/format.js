// Formato de fechas e importes para la interfaz (es-ES). Los importes se guardan tal cual se escriben.
import { parseDay } from "./deadlines";

const dateFormat = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", year: "numeric" });
const moneyFormat = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });

export function formatDate(value) {
  const date = value instanceof Date ? value : parseDay(value);
  return date ? dateFormat.format(date) : "—";
}

// Admite «12,50» o «12.50». Si no es un número, se muestra tal cual se escribió.
export function formatMoney(value) {
  if (value === "" || value === null || value === undefined) return "—";
  const number = Number(String(value).replace(",", "."));
  return Number.isFinite(number) ? moneyFormat.format(number) : String(value);
}
