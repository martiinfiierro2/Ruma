import { Link } from "react-router-dom";
import TopBar from "../../components/TopBar";
import EmptyState from "../../components/EmptyState";
import Icon from "../../components/Icon";
import WishRow from "./WishRow";
import { useDeseos } from "./DeseosContext";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

// Lista de deseos: lo último que guardaste, arriba. Los deseos se añaden con su botón, no con el escáner.
export default function DeseosPage() {
  const { deseos } = useDeseos();
  const t = texts.deseos;

  const add = (
    <Link to={routes.nuevoDeseo} className="icon-button" aria-label={t.add}>
      <Icon name="plus" />
    </Link>
  );

  return (
    <>
      <TopBar title={t.title} back={routes.biblioteca} actions={deseos.length ? add : null} />
      {deseos.length === 0 ? (
        <EmptyState title={t.empty} text={t.emptyText} action={{ label: t.emptyAction, to: routes.nuevoDeseo }} />
      ) : (
        <div className="deseos">
          <p className="deseos-summary">
            <span>{t.sorted}</span>
            <span className="mono">{deseos.length}</span>
          </p>
          <ul className="wish-list">
            {deseos.map(deseo => <WishRow key={deseo.id} deseo={deseo} />)}
          </ul>
        </div>
      )}
    </>
  );
}
