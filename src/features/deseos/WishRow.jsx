import { Link } from "react-router-dom";
import StateTag from "../../components/StateTag";
import WishThumb from "./WishThumb";
import { formatMoney } from "../resguardos/format";
import { wishStates } from "../../config/states";
import { routes } from "../../config/navigation";

// Sin servidor no hay vigilancia: todos los deseos están «Sin vigilancia».
const state = wishStates.find(item => item.id === "sin-vigilancia");

// Fila de la Lista de deseos: miniatura; producto y precio; tienda y estado.
export default function WishRow({ deseo }) {
  return (
    <li>
      <Link to={routes.deseo(deseo.id)} className="wish-row">
        <WishThumb capture={deseo.capture} />
        <span className="wish-row-body">
          <span className="wish-row-line">
            <span className="wish-row-name">{deseo.name}</span>
            <span className="wish-row-price mono">{formatMoney(deseo.price)}</span>
          </span>
          <span className="wish-row-line">
            <span className="wish-row-store">{deseo.store}</span>
            <StateTag label={state.label} tone={state.tone} />
          </span>
        </span>
      </Link>
    </li>
  );
}
