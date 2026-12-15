import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import TabBar from "../components/TabBar";
import LoadError from "../components/LoadError";
import SyncError from "../components/SyncError";
import Biblioteca from "../pages/Biblioteca";
import Avisos from "../pages/Avisos";
import Perfil from "../pages/Perfil";
import NotFound from "../pages/NotFound";
import CuentaProvider from "../features/cuenta/CuentaProvider";
import AccesoPage from "../features/cuenta/AccesoPage";
import { useCuenta } from "../features/cuenta/CuentaContext";
import TicketsProvider from "../features/resguardos/TicketsProvider";
import { useTickets } from "../features/resguardos/TicketsContext";
import ResguardosPage from "../features/resguardos/ResguardosPage";
import TicketPage from "../features/resguardos/TicketPage";
import EditarTicketPage from "../features/resguardos/EditarTicketPage";
import CajaPage from "../features/resguardos/CajaPage";
import DeseosProvider from "../features/deseos/DeseosProvider";
import { useDeseos } from "../features/deseos/DeseosContext";
import DeseosPage from "../features/deseos/DeseosPage";
import DeseoPage from "../features/deseos/DeseoPage";
import NuevoDeseoPage from "../features/deseos/NuevoDeseoPage";
import EditarDeseoPage from "../features/deseos/EditarDeseoPage";
import EscanerPage from "../features/escaner/EscanerPage";
import RevisarPage from "../features/escaner/RevisarPage";
import useTheme from "./useTheme";
import { isBleedPath, tabBarPaths } from "../config/navigation";
import { texts } from "../config/texts";

export default function App() {
  return (
    <CuentaProvider>
      <Shell />
    </CuentaProvider>
  );
}

// Un cambio que no llegó al servidor, de tickets o de deseos: un solo aviso arriba.
function SyncNotice() {
  const tickets = useTickets();
  const deseos = useDeseos();
  const problem = tickets.problem || deseos.problem;
  const close = () => {
    tickets.clearProblem();
    deseos.clearProblem();
  };
  return <SyncError message={problem} onClose={close} />;
}

// Columna de la app. Sin sesión solo se ve Acceso; con ella, los datos de la cuenta y la barra inferior.
function Shell() {
  const { pathname } = useLocation();
  const [theme, setTheme] = useTheme();
  const { status, retry } = useCuenta();
  const signedIn = status === "in";
  const showTabs = signedIn && tabBarPaths.includes(pathname);

  // Cada pantalla empieza arriba, como en una app nativa.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="app">
      <a className="skip-link" href="#contenido">{texts.app.skip}</a>
      <main id="contenido" className={`app-main${signedIn && isBleedPath(pathname) ? " is-bleed" : ""}`} tabIndex={-1}>
        {status === "failed" && <LoadError onRetry={retry} />}
        {status === "out" && <AccesoPage />}
        {signedIn && (
          <TicketsProvider>
            <DeseosProvider>
              <SyncNotice />
              <Routes>
                <Route path="/" element={<Biblioteca />} />
                <Route path="/resguardos" element={<ResguardosPage />} />
                <Route path="/resguardos/:id" element={<TicketPage />} />
                <Route path="/resguardos/:id/editar" element={<EditarTicketPage />} />
                <Route path="/resguardos/:id/caja" element={<CajaPage />} />
                <Route path="/deseos" element={<DeseosPage />} />
                <Route path="/deseos/nuevo" element={<NuevoDeseoPage />} />
                <Route path="/deseos/:id" element={<DeseoPage />} />
                <Route path="/deseos/:id/editar" element={<EditarDeseoPage />} />
                <Route path="/escanear" element={<EscanerPage />} />
                <Route path="/escanear/revisar" element={<RevisarPage />} />
                <Route path="/avisos" element={<Avisos />} />
                <Route path="/perfil" element={<Perfil theme={theme} onThemeChange={setTheme} />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </DeseosProvider>
          </TicketsProvider>
        )}
      </main>
      {showTabs && <TabBar />}
    </div>
  );
}
