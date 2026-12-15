import { useCallback, useMemo, useState } from "react";
import { TicketsContext } from "./TicketsContext";

// Ticket: { id, type, store, date, total, articles[], deadlines[], document: { file, url, name, kind, mime } }.
// El documento es un objectURL del archivo original; se libera al eliminar el ticket.
export default function TicketsProvider({ children }) {
  const [tickets, setTickets] = useState([]);
  const [draft, setDraftState] = useState(null);

  // Borrador = documento recién capturado o subido, pendiente de revisar y guardar.
  const setDraft = useCallback(next => {
    setDraftState(current => {
      if (current && current !== next) URL.revokeObjectURL(current.url);
      return next;
    });
  }, []);

  const addTicket = useCallback(ticket => {
    setTickets(current => [ticket, ...current]);
    // El documento pasa al ticket: se suelta el borrador sin liberar su URL.
    setDraftState(null);
  }, []);

  const updateTicket = useCallback((id, changes) => {
    setTickets(current => current.map(ticket => (ticket.id === id ? { ...ticket, ...changes } : ticket)));
  }, []);

  const removeTicket = useCallback(id => {
    setTickets(current => {
      const ticket = current.find(item => item.id === id);
      if (ticket) URL.revokeObjectURL(ticket.document.url);
      return current.filter(item => item.id !== id);
    });
  }, []);

  const value = useMemo(
    () => ({ tickets, draft, setDraft, addTicket, updateTicket, removeTicket }),
    [tickets, draft, setDraft, addTicket, updateTicket, removeTicket],
  );

  return <TicketsContext value={value}>{children}</TicketsContext>;
}
