import { createContext, useContext } from "react";

// Tickets de la cuenta (en el servidor) y borrador del escáner (TicketsProvider.jsx).
export const TicketsContext = createContext(null);

export function useTickets() {
  const value = useContext(TicketsContext);
  if (!value) throw new Error("useTickets necesita <TicketsProvider>");
  return value;
}
