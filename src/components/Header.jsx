import { Link, NavLink } from "react-router-dom";
import { areas } from "../config/areas";

export default function Header() {
  return (
    <header className="header">
      <Link className="header-brand" to="/">Ruma</Link>
      <nav className="header-nav" aria-label="Secciones">
        {areas.map(area => <NavLink key={area.id} className="header-link" to={area.path}>{area.label}</NavLink>)}
      </nav>
    </header>
  );
}
