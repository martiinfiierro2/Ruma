import Icon from "./Icon";
import { texts } from "../config/texts";

// Aviso de que un cambio no llegó al servidor (sin conexión, límite de uso…). Se cierra a mano.
export default function SyncError({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="sync-error" role="alert">
      <p>{message}</p>
      <button type="button" className="icon-button" aria-label={texts.api.close} onClick={onClose}>
        <Icon name="x" size={20} />
      </button>
    </div>
  );
}
