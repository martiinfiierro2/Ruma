import { Link } from "react-router-dom";
import EmptyState from "../components/EmptyState";
import { areas, homeBlocks } from "../config/areas";

const areaById = Object.fromEntries(areas.map(area => [area.id, area]));

export default function Home() {
  return (
    <section className="home" aria-labelledby="home-title">
      <h1 id="home-title" className="home-title">Lo que tienes pendiente</h1>
      <div className="home-grid">
        {homeBlocks.map(block => (
          <article key={block.id} className="home-block" aria-labelledby={`block-${block.id}`}>
            <header className="home-block-header">
              <h2 id={`block-${block.id}`} className="home-block-title">{block.title}</h2>
              <Link className="home-block-link" to={areaById[block.area].path}>Ver todo</Link>
            </header>
            <EmptyState title={block.empty} />
          </article>
        ))}
      </div>
    </section>
  );
}
