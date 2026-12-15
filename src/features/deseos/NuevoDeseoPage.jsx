import { useNavigate } from "react-router-dom";
import TopBar from "../../components/TopBar";
import DeseoForm from "./DeseoForm";
import { useDeseos } from "./DeseosContext";
import { emptyDeseo } from "./wishValues";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

export default function NuevoDeseoPage() {
  const navigate = useNavigate();
  const { addDeseo } = useDeseos();
  const t = texts.formularioDeseo;

  return (
    <>
      <TopBar title={t.newTitle} back={routes.deseos} />
      <DeseoForm
        initial={emptyDeseo()}
        submitLabel={t.save}
        onSubmit={values =>
          addDeseo(values)
            .then(id => navigate(routes.deseo(id), { replace: true }))
            .catch(() => {})
        }
      />
    </>
  );
}
