import TopBar from "../components/TopBar";
import EmptyState from "../components/EmptyState";
import { routes } from "../config/navigation";
import { texts } from "../config/texts";

// Historial de notificaciones (campana). Las notificaciones llegan con la fase de recordatorios.
export default function Avisos() {
  const t = texts.avisos;
  return (
    <>
      <TopBar title={t.title} back={routes.biblioteca} />
      <p className="page-intro">{t.intro}</p>
      <EmptyState title={t.empty} text={t.emptyText} />
    </>
  );
}
