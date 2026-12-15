import { useNavigate, useParams } from "react-router-dom";
import TopBar from "../../components/TopBar";
import EmptyState from "../../components/EmptyState";
import StateTag from "../../components/StateTag";
import OptionsMenu from "../../components/OptionsMenu";
import Icon from "../../components/Icon";
import { useDeseos } from "./DeseosContext";
import { amount } from "./wishValues";
import { formatDate, formatMoney } from "../resguardos/format";
import { wishStates } from "../../config/states";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

const t = texts.deseo;
const state = wishStates.find(item => item.id === "sin-vigilancia");

// Diferencia entre el precio apuntado y el que quieres pagar; nada si falta alguno.
function priceGap(deseo) {
  const price = amount(deseo.price);
  const target = amount(deseo.targetPrice);
  if (price === null || target === null) return "";
  return price <= target ? t.reached : t.gap(formatMoney(price - target));
}

export default function DeseoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deseos, removeDeseo } = useDeseos();
  const deseo = deseos.find(item => item.id === id);

  if (!deseo) {
    return (
      <>
        <TopBar title={texts.deseos.title} back={routes.deseos} />
        <EmptyState title={t.notFound} />
      </>
    );
  }

  const remove = () => {
    if (!window.confirm(t.confirmRemove)) return;
    navigate(routes.deseos, { replace: true });
    removeDeseo(deseo.id);
  };

  const gap = priceGap(deseo);

  return (
    <>
      <TopBar
        title={deseo.store}
        back={routes.deseos}
        actions={
          <OptionsMenu
            label={t.options}
            items={[
              { id: "edit", label: t.edit, icon: "edit", onSelect: () => navigate(routes.editarDeseo(deseo.id)) },
              { id: "remove", label: t.remove, icon: "trash", onSelect: remove, danger: true },
            ]}
          />
        }
      />

      <div className="wish">
        {deseo.capture && <img className="wish-capture" src={deseo.capture.url} alt="" />}

        <h2 className="wish-name">{deseo.name}</h2>

        <p className="wish-status">
          <StateTag label={state.label} tone={state.tone} />
          <span className="mono">{t.savedOn} {formatDate(new Date(deseo.savedAt))}</span>
        </p>

        <section className="card wish-prices" aria-label={t.price}>
          <dl className="wish-price-list">
            <div>
              <dt>{t.price}</dt>
              <dd className="mono">{formatMoney(deseo.price)}</dd>
            </div>
            <div>
              <dt>{t.targetPrice}</dt>
              <dd className="mono">{formatMoney(deseo.targetPrice)}</dd>
            </div>
          </dl>
          {gap && <p className="wish-gap">{gap}</p>}
        </section>

        <p className="wish-note">{t.watchNote}</p>
      </div>

      <div className="action-bar">
        <a className="button is-primary" href={deseo.url} target="_blank" rel="noopener noreferrer">
          <Icon name="share" size={20} stroke={2} />
          {t.open}
        </a>
      </div>
    </>
  );
}
