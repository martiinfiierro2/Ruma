import { Link } from "react-router-dom";
import AppHeader from "../components/AppHeader";
import Icon from "../components/Icon";
import { useTickets } from "../features/resguardos/TicketsContext";
import { useDeseos } from "../features/deseos/DeseosContext";
import { shelves } from "../config/navigation";
import { texts } from "../config/texts";

// Primera pantalla: Resguardos y Lista de deseos por separado, con su número de elementos.
// Vacía, cada apartado muestra 0; no hay pantalla de bienvenida ni recomendaciones.
export default function Biblioteca() {
  const { tickets } = useTickets();
  const { deseos } = useDeseos();
  const counts = { resguardos: tickets.length, deseos: deseos.length };

  return (
    <>
      <AppHeader />
      <h1 className="page-title">{texts.biblioteca.title}</h1>
      <ul className="shelves">
        {shelves.map(shelf => {
          const count = counts[shelf.id];
          return (
            <li key={shelf.id}>
              <Link to={shelf.path} className={`shelf is-${shelf.id}`}>
                <span className="shelf-icon"><Icon name={shelf.icon} size={28} /></span>
                <span className="shelf-body">
                  <strong className="shelf-title">{shelf.title}</strong>
                  <span className="shelf-text">{shelf.text}</span>
                  <span className="shelf-count mono">{count} {shelf.unit[count === 1 ? 0 : 1]}</span>
                </span>
                <span className="shelf-go"><Icon name="chev" size={22} stroke={2} /></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
