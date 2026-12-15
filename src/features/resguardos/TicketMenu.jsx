import { useEffect, useRef, useState } from "react";
import Icon from "../../components/Icon";
import { texts } from "../../config/texts";

// Menú ⋯ del ticket: editar datos y eliminar. El PDF original no se edita.
// Se cierra con Escape (devolviendo el foco al botón) o al pulsar fuera.
export default function TicketMenu({ onEdit, onRemove }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = event => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    const onPointer = event => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const t = texts.ticket;

  return (
    <div className="ticket-menu" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        className="icon-button"
        aria-label={t.options}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(value => !value)}
      >
        <Icon name="more" />
      </button>
      {open && (
        <div className="ticket-menu-list">
          <button type="button" className="ticket-menu-item" onClick={onEdit}>
            <Icon name="edit" size={20} />
            {t.edit}
          </button>
          <button type="button" className="ticket-menu-item is-danger" onClick={onRemove}>
            <Icon name="trash" size={20} />
            {t.remove}
          </button>
        </div>
      )}
    </div>
  );
}
