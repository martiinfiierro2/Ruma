import { useNavigate } from "react-router-dom";
import Icon from "./Icon";
import { texts } from "../config/texts";

// Barra de las pantallas interiores: volver, título y acciones a la derecha.
// `back` es la ruta de vuelta; se usa una ruta fija y no el historial para que
// un enlace abierto desde una notificación también sepa a dónde volver.
export default function TopBar({ title, back, actions }) {
  const navigate = useNavigate();
  return (
    <header className="top-bar">
      <button type="button" className="icon-button" aria-label={texts.header.back} onClick={() => navigate(back)}>
        <Icon name="back" />
      </button>
      <h1 className="top-bar-title">{title}</h1>
      <div className="top-bar-actions">{actions}</div>
    </header>
  );
}
