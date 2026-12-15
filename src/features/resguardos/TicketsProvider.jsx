import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TicketsContext } from "./TicketsContext";
import LoadError from "../../components/LoadError";
import { request, upload } from "../../app/api";

const newestFirst = (a, b) => (b.savedAt ?? 0) - (a.savedAt ?? 0);

// Ticket (forma de la API): { id, type, store, date, total, articles[], deadlines[], barcode, savedAt,
// document: { url, name, kind, mime } }. Se guardan en el servidor, en la cuenta con sesión abierta.
// La URL del documento es la de la API (/api/tickets/:id/documento): el navegador la pide con la cookie.
export default function TicketsProvider({ children }) {
  const [tickets, setTickets] = useState([]);
  const [draft, setDraftState] = useState(null);
  const [status, setStatus] = useState("loading");
  const [problem, setProblem] = useState("");
  const current = useRef(tickets);

  useEffect(() => {
    current.current = tickets;
  }, [tickets]);

  // Pide la lista. El estado solo cambia al llegar la respuesta; «cargando» lo pone el reintento.
  const load = useCallback(() => {
    request("/tickets")
      .then(data => {
        setTickets(data.tickets.sort(newestFirst));
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const retry = () => {
    setStatus("loading");
    load();
  };

  // Un fallo se enseña en el aviso común (SyncError) y se devuelve a quien llamó, que decide si navegar.
  const report = useCallback(error => {
    setProblem(error.message);
    throw error;
  }, []);

  // Borrador = documento recién capturado o subido, pendiente de revisar y guardar.
  const setDraft = useCallback(next => {
    setDraftState(previous => {
      if (previous && previous !== next) URL.revokeObjectURL(previous.url);
      return next;
    });
  }, []);

  // Primero los datos y después el documento. Si el documento no llega, el ticket se borra:
  // un ticket sin su documento original no debe quedar a medias.
  const addTicket = useCallback(async ({ document, ...values }) => {
    try {
      await request("/tickets", { method: "POST", body: values });
      const named = new File([document.file], document.name, { type: document.mime });
      const { ticket } = await upload(`/tickets/${values.id}/documento`, named).catch(async error => {
        await request(`/tickets/${values.id}`, { method: "DELETE" }).catch(() => {});
        throw error;
      });
      setTickets(list => [ticket, ...list]);
      setDraft(null);
      return ticket.id;
    } catch (error) {
      return report(error);
    }
  }, [report, setDraft]);

  // La API sustituye el ticket entero: se envía el actual con los cambios encima.
  const updateTicket = useCallback(async (id, changes) => {
    const previous = current.current.find(ticket => ticket.id === id);
    if (!previous) return null;
    try {
      const { ticket } = await request(`/tickets/${id}`, { method: "PUT", body: { ...previous, ...changes } });
      setTickets(list => list.map(item => (item.id === id ? ticket : item)));
      return ticket;
    } catch (error) {
      return report(error);
    }
  }, [report]);

  const removeTicket = useCallback(async id => {
    try {
      await request(`/tickets/${id}`, { method: "DELETE" });
      setTickets(list => list.filter(item => item.id !== id));
    } catch (error) {
      // Quien borra ya ha salido de la ficha: solo se avisa.
      setProblem(error.message);
    }
  }, []);

  const clearProblem = useCallback(() => setProblem(""), []);

  const value = useMemo(
    () => ({ tickets, draft, problem, clearProblem, setDraft, addTicket, updateTicket, removeTicket }),
    [tickets, draft, problem, clearProblem, setDraft, addTicket, updateTicket, removeTicket],
  );

  if (status === "failed") return <LoadError onRetry={retry} />;
  // Hasta tener la lista no se pinta nada: así un enlace directo a un ticket no muestra «no existe».
  if (status === "loading") return null;
  return <TicketsContext value={value}>{children}</TicketsContext>;
}
