// Mensaje para listas sin datos. Mientras no haya almacenamiento, es lo que muestra cada bloque:
// no se inventan tickets ni plazos de ejemplo.
export default function EmptyState({ title, text }) {
  return (
    <div className="empty-state">
      <p className="empty-state-title">{title}</p>
      {text && <p className="empty-state-text">{text}</p>}
    </div>
  );
}
