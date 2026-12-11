// Etiqueta de estado de un ticket o deseo. El color sale del tono (tokens.css, --tone-*).
export default function StateTag({ label, tone }) {
  return <span className={`state-tag tone-${tone}`}>{label}</span>;
}
