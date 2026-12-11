import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Icon from "../../components/Icon";
import { useTickets } from "./TicketsContext";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

// Mantiene la pantalla encendida mientras se enseña el ticket. Subir el brillo solo es
// posible en una app nativa; en la web el máximo es evitar que se apague.
function useWakeLock() {
  useEffect(() => {
    if (!("wakeLock" in navigator)) return undefined;
    let lock = null;
    let cancelled = false;
    const request = () => {
      if (document.visibilityState !== "visible") return;
      navigator.wakeLock.request("screen").then(sentinel => {
        if (cancelled) sentinel.release();
        else lock = sentinel;
      }).catch(() => {});
    };
    // El sistema suelta el bloqueo al cambiar de pestaña: se pide otra vez al volver.
    document.addEventListener("visibilitychange", request);
    request();
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", request);
      lock?.release();
    };
  }, []);
}

export default function CajaPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tickets } = useTickets();
  const ticket = tickets.find(item => item.id === id);
  useWakeLock();

  const close = () => navigate(ticket ? routes.ticket(id) : routes.resguardos);
  const t = texts.caja;

  return (
    <div className="caja">
      <header className="caja-header">
        <button type="button" className="icon-button" aria-label={texts.escaner.close} onClick={close}>
          <Icon name="x" />
        </button>
        <h1 className="caja-title">{ticket ? ticket.store : t.title}</h1>
        <span className="caja-spacer" />
      </header>
      {ticket?.document.kind === "image" && (
        <img className="caja-image" src={ticket.document.url} alt={`${t.title}: ${ticket.store}`} />
      )}
      {ticket?.document.kind === "pdf" && (
        <div className="caja-pdf">
          <p>{t.pdfNote}</p>
          <a className="button is-primary" href={ticket.document.url} target="_blank" rel="noreferrer">{t.openPdf}</a>
        </div>
      )}
      {ticket ? <p className="caja-note">{t.note}</p> : <p className="caja-note">{texts.ticket.notFound}</p>}
    </div>
  );
}
