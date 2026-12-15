// Cálculo de plazos y estado de un ticket. Sin React: se puede probar y reutilizar en el backend.
import { deadlineTypes, ticketStates, urgentDays } from "../../config/states";

const DAY_MS = 24 * 60 * 60 * 1000;

// Fecha local "aaaa-mm-dd" → Date a medianoche local (new Date("aaaa-mm-dd") la tomaría en UTC).
export function parseDay(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

export function today() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function toDayString(date) {
  const pad = number => String(number).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Último día del plazo: la fecha indicada o la compra más la duración.
export function deadlineEnd(deadline, purchaseDate) {
  if (deadline.mode === "date") return parseDay(deadline.date);
  const start = parseDay(purchaseDate);
  const amount = Number(deadline.amount);
  if (!start || !amount) return null;
  const end = new Date(start);
  if (deadline.unit === "dias") end.setDate(end.getDate() + amount);
  if (deadline.unit === "meses") end.setMonth(end.getMonth() + amount);
  if (deadline.unit === "anios") end.setFullYear(end.getFullYear() + amount);
  return end;
}

// Cada plazo con su fin y los días que quedan (negativo si ya pasó), ordenados por fin.
export function describeDeadlines(ticket, now = today()) {
  return ticket.deadlines
    .map(deadline => {
      const end = deadlineEnd(deadline, ticket.date);
      const daysLeft = end ? Math.round((end - now) / DAY_MS) : null;
      const type = deadlineTypes.find(item => item.id === deadline.type);
      return { ...deadline, end, daysLeft, typeInfo: type };
    })
    .filter(item => item.end)
    .sort((a, b) => a.end - b.end);
}

// Estado del ticket = el plazo vivo más cercano. Devuelve { label, tone, key, daysLeft }.
export function ticketStatus(ticket, now = today()) {
  const deadlines = describeDeadlines(ticket, now);
  if (!deadlines.length) return { ...ticketStates.none, key: "none", daysLeft: null, nearest: null };
  const nearest = deadlines.find(item => item.daysLeft >= 0);
  if (!nearest) return { ...ticketStates.ended, key: "ended", daysLeft: null, nearest: null };
  const urgent = nearest.daysLeft <= urgentDays;
  return {
    label: urgent ? nearest.typeInfo.soon : nearest.typeInfo.active,
    tone: urgent ? "urgent" : nearest.typeInfo.tone,
    key: nearest.type,
    daysLeft: nearest.daysLeft,
    nearest,
  };
}

// Filtros de Resguardos (ids de ticketFilters en states.js).
export function matchesFilter(ticket, filter, status) {
  if (filter === "devolver") return status.key === "devolucion" || status.key === "cambio";
  if (filter === "garantia") return describeDeadlines(ticket).some(item => item.type === "garantia" && item.daysLeft >= 0);
  if (filter === "regalos") return ticket.type === "regalo" || ticket.articles.some(article => article.destination === "regalo");
  if (filter === "acabados") return status.key === "ended";
  return true;
}

// Orden «por vencimiento»: primero lo que acaba antes; luego sin plazos y al final los acabados.
export function compareByDeadline(a, b) {
  const rank = status => (status.daysLeft !== null ? 0 : status.key === "none" ? 1 : 2);
  const diff = rank(a.status) - rank(b.status);
  if (diff) return diff;
  if (a.status.daysLeft !== null) return a.status.daysLeft - b.status.daysLeft;
  return (b.ticket.date || "").localeCompare(a.ticket.date || "");
}
