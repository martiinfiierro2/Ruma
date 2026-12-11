import { Route, Routes } from "react-router-dom";
import Header from "../components/Header";
import EmptyState from "../components/EmptyState";
import Home from "../pages/Home";
import Area from "../pages/Area";
import { areas } from "../config/areas";

export default function App() {
  return (
    <div className="app">
      <a className="skip-link" href="#contenido">Saltar al contenido</a>
      <Header />
      <main id="contenido" className="app-main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          {areas.map(area => <Route key={area.id} path={area.path} element={<Area area={area} />} />)}
          <Route path="*" element={<EmptyState title="Esta página no existe." text="Vuelve al inicio para ver tus pendientes." />} />
        </Routes>
      </main>
    </div>
  );
}
