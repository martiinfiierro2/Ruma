import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Icon from "../../components/Icon";
import BarcodeCrop from "./BarcodeCrop";
import BarcodeView from "./BarcodeView";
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

const t = texts.caja;

// Foto del ticket: el código de barras ampliado si está marcado, o la foto entera.
// El recuadro (`ticket.barcode`) se guarda con el ticket; la foto no se toca.
function ImageDocument({ ticket, onSaveBox, onRemoveBox }) {
  const [cropping, setCropping] = useState(false);
  const [whole, setWhole] = useState(false);
  const box = ticket.barcode;
  const alt = `${t.title}: ${ticket.store}`;

  if (cropping) {
    return (
      <BarcodeCrop
        src={ticket.document.url}
        initial={box}
        onCancel={() => setCropping(false)}
        onSave={next => {
          onSaveBox(next);
          setWhole(false);
          setCropping(false);
        }}
      />
    );
  }

  return (
    <>
      {box && (
        <div className="caja-switch" role="group" aria-label={t.view}>
          <button type="button" aria-pressed={!whole} onClick={() => setWhole(false)}>{t.showCode}</button>
          <button type="button" aria-pressed={whole} onClick={() => setWhole(true)}>{t.showWhole}</button>
        </div>
      )}
      {box && !whole ? (
        <BarcodeView src={ticket.document.url} box={box} alt={alt} />
      ) : (
        <img className="caja-image" src={ticket.document.url} alt={alt} />
      )}
      <div className="caja-actions">
        <button type="button" className="button" onClick={() => setCropping(true)}>
          <Icon name="scan" size={20} stroke={2} />
          {box ? t.recrop : t.markCode}
        </button>
        {box && <button type="button" className="button" onClick={onRemoveBox}>{t.removeCrop}</button>}
      </div>
    </>
  );
}

export default function CajaPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tickets, updateTicket } = useTickets();
  const ticket = tickets.find(item => item.id === id);
  useWakeLock();

  const close = () => navigate(ticket ? routes.ticket(id) : routes.resguardos);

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
        <ImageDocument
          ticket={ticket}
          onSaveBox={box => updateTicket(ticket.id, { barcode: box }).catch(() => {})}
          onRemoveBox={() => updateTicket(ticket.id, { barcode: null }).catch(() => {})}
        />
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
