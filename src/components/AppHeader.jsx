import { Link } from "react-router-dom";
import Logo from "./Logo";
import Icon from "./Icon";
import { routes } from "../config/navigation";
import { texts } from "../config/texts";

// Cabecera de las pantallas principales: logo y campana de avisos.
export default function AppHeader() {
  return (
    <header className="app-header">
      <Link to={routes.biblioteca} className="app-header-home" aria-label={texts.header.home}>
        <Logo />
      </Link>
      <Link to={routes.avisos} className="icon-button" aria-label={texts.header.alerts}>
        <Icon name="bell" />
      </Link>
    </header>
  );
}
