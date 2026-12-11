import EmptyState from "../components/EmptyState";
import { areaCatalogs } from "../config/states";

// Pantalla común de cada área mientras no tengan funcionalidad propia.
// Cuando un área crezca, pasará a su propio archivo en pages/ con su hoja en styles/pages/.
export default function Area({ area }) {
  const catalog = areaCatalogs[area.id];
  return (
    <section className="area" aria-labelledby="area-title">
      <h1 id="area-title" className="area-title">{area.title}</h1>
      <p className="area-lead">{area.lead}</p>
      <EmptyState title={area.empty} text="El registro todavía no está disponible en esta versión." />
      {catalog && (
        <div className="area-catalog">
          <h2 className="area-catalog-title">{catalog.title}</h2>
          <ol className="area-catalog-list">
            {catalog.items.map(item => <li key={item.id} className="area-catalog-item">{item.label}</li>)}
          </ol>
        </div>
      )}
    </section>
  );
}
