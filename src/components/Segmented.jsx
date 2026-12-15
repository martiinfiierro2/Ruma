// Selector de una opción entre pocas (tipo de documento, tema, duración o fecha).
// Son botones con aria-pressed: funcionan con teclado y lector sin lógica extra.
export default function Segmented({ label, options, value, onChange }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map(option => (
        <button
          key={option.id}
          type="button"
          className="segmented-option"
          aria-pressed={option.id === value}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
