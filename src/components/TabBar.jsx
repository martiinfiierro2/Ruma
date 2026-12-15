import { Link, useLocation } from "react-router-dom";
import Icon from "./Icon";
import { tabs } from "../config/navigation";
import { texts } from "../config/texts";

// Barra inferior: Biblioteca · Escanear · Perfil. App.jsx decide en qué pantallas aparece.
export default function TabBar() {
  const { pathname } = useLocation();
  return (
    <nav className="tab-bar" aria-label={texts.header.nav}>
      {tabs.map(tab => {
        const active = tab.match.some(prefix => (prefix === "/" ? pathname === "/" : pathname.startsWith(prefix)));
        return (
          <Link
            key={tab.id}
            to={tab.path}
            className={`tab-bar-item${tab.central ? " is-central" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <span className="tab-bar-icon"><Icon name={tab.icon} size={tab.central ? 26 : 24} stroke={tab.central ? 2 : 1.8} /></span>
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
