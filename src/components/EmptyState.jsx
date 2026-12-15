import { Link } from "react-router-dom";

// Mensaje de las listas sin datos. Mientras no haya almacenamiento es lo que muestra cada lista:
// no se inventan tickets ni plazos de ejemplo. `action` es opcional: { label, to }.
export default function EmptyState({ title, text, action }) {
  return (
    <div className="empty-state">
      <p className="empty-state-title">{title}</p>
      {text && <p className="empty-state-text">{text}</p>}
      {action && <Link className="button is-primary" to={action.to}>{action.label}</Link>}
    </div>
  );
}
