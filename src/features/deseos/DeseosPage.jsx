import TopBar from "../../components/TopBar";
import EmptyState from "../../components/EmptyState";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

// Lista de deseos. Añadir productos y vigilar su precio está pendiente de diseño y llega con
// la fase de vigilancia; hasta entonces la lista está vacía y no se inventan productos.
export default function DeseosPage() {
  const t = texts.deseos;
  return (
    <>
      <TopBar title={t.title} back={routes.biblioteca} />
      <EmptyState title={t.empty} text={t.emptyText} />
    </>
  );
}
