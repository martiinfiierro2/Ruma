import { createContext, useContext } from "react";

// Tickets guardados y borrador del escáner. Vive en memoria: se pierde al recargar
// hasta que exista el almacenamiento privado (fase 1 de PRODUCT.md).
export const TicketsContext = createContext(null);

export function useTickets() {
  const value = useContext(TicketsContext);
  if (!value) throw new Error("useTickets necesita <TicketsProvider>");
  return value;
}
