import logoClaro from "../assets/brand/logo-claro.svg";
import logoOscuro from "../assets/brand/logo-oscuro.svg";

// Símbolo y palabra «ruma». Se pintan las dos versiones y el CSS muestra la del tema activo,
// porque el tema puede venir del sistema y no solo del estado de React.
export default function Logo() {
  return (
    <span className="logo">
      <img className="logo-mark logo-light" src={logoClaro} alt="" />
      <img className="logo-mark logo-dark" src={logoOscuro} alt="" />
      <span className="logo-word" aria-hidden="true">ruma</span>
    </span>
  );
}
