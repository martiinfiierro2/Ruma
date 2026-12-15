import { texts } from "../config/texts";

// Sin conexión con el servidor al abrir la app: mensaje y botón para volver a intentarlo.
export default function LoadError({ onRetry }) {
  return (
    <div className="empty-state" role="alert">
      <p className="empty-state-title">{texts.api.loadFailed}</p>
      <p className="empty-state-text">{texts.api.loadFailedText}</p>
      <button type="button" className="button is-primary" onClick={onRetry}>{texts.api.retry}</button>
    </div>
  );
}
