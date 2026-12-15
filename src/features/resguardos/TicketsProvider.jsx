import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TicketsContext } from "./TicketsContext";
import { readAll, removeItem, saveItem } from "../../app/storage";
import { storageSettings } from "../../config/storage";

const store = storageSettings.stores.tickets;

// La URL del documento solo vale mientras la página está abierta: no se guarda y se crea al cargar.
const toStored = ({ document, ...ticket }) => ({ ...ticket, document: { ...document, url: undefined } });
const withUrl = ticket => ({ ...ticket, document: { ...ticket.document, url: URL.createObjectURL(ticket.document.file) } });
const newestFirst = (a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0);

// Ticket: { id, type, store, date, total, articles[], deadlines[], savedAt, document: { file, url, name, kind, mime } }.
// Se guardan en el dispositivo (IndexedDB). `storage`: "loading", "device" o "memory" si el navegador no deja guardar.
export default function TicketsProvider({ children }) {
  const [tickets, setTickets] = useState([]);
  const [draft, setDraftState] = useState(null);
  const [storage, setStorage] = useState("loading");
  const current = useRef(tickets);

  useEffect(() => {
    current.current = tickets;
  }, [tickets]);

  useEffect(() => {
    let alive = true;
    readAll(store)
      .then(saved => {
        const loaded = saved.map(withUrl).sort(newestFirst);
        if (!alive) return loaded.forEach(ticket => URL.revokeObjectURL(ticket.document.url));
        setTickets(loaded);
        setStorage("device");
      })
      .catch(() => alive && setStorage("memory"));
    return () => {
      alive = false;
    };
  }, []);

  // Si una escritura falla, la app sigue en memoria y Perfil lo indica.
  const persist = useCallback(promise => promise.catch(() => setStorage("memory")), []);

  // Borrador = documento recién capturado o subido, pendiente de revisar y guardar.
  const setDraft = useCallback(next => {
    setDraftState(previous => {
      if (previous && previous !== next) URL.revokeObjectURL(previous.url);
      return next;
    });
  }, []);

  const addTicket = useCallback(ticket => {
    const saved = { ...ticket, savedAt: Date.now() };
    setTickets(list => [saved, ...list]);
    // El documento pasa al ticket: se suelta el borrador sin liberar su URL.
    setDraftState(null);
    persist(saveItem(store, toStored(saved)));
  }, [persist]);

  const updateTicket = useCallback((id, changes) => {
    const previous = current.current.find(ticket => ticket.id === id);
    if (!previous) return;
    const updated = { ...previous, ...changes };
    setTickets(list => list.map(ticket => (ticket.id === id ? updated : ticket)));
    persist(saveItem(store, toStored(updated)));
  }, [persist]);

  const removeTicket = useCallback(id => {
    const ticket = current.current.find(item => item.id === id);
    if (ticket) URL.revokeObjectURL(ticket.document.url);
    setTickets(list => list.filter(item => item.id !== id));
    persist(removeItem(store, id));
  }, [persist]);

  const value = useMemo(
    () => ({ tickets, draft, storage, setDraft, addTicket, updateTicket, removeTicket }),
    [tickets, draft, storage, setDraft, addTicket, updateTicket, removeTicket],
  );

  // Hasta leer el dispositivo no se pinta nada: así un enlace directo a un ticket no muestra «no existe».
  if (storage === "loading") return null;
  return <TicketsContext value={value}>{children}</TicketsContext>;
}
