import { useNavigate, useParams } from "react-router-dom";
import TopBar from "../../components/TopBar";
import EmptyState from "../../components/EmptyState";
import DeseoForm from "./DeseoForm";
import { useDeseos } from "./DeseosContext";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

export default function EditarDeseoPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deseos, updateDeseo } = useDeseos();
  const deseo = deseos.find(item => item.id === id);
  const t = texts.formularioDeseo;

  if (!deseo) {
    return (
      <>
        <TopBar title={texts.deseos.title} back={routes.deseos} />
        <EmptyState title={texts.deseo.notFound} />
      </>
    );
  }

  const { url, name, store, price, targetPrice, capture } = deseo;

  return (
    <>
      <TopBar title={t.editTitle} back={routes.deseo(id)} />
      <DeseoForm
        initial={{ url, name, store, price, targetPrice, capture }}
        submitLabel={t.saveChanges}
        onSubmit={values =>
          updateDeseo(id, values)
            .then(() => navigate(routes.deseo(id), { replace: true }))
            .catch(() => {})
        }
      />
    </>
  );
}
