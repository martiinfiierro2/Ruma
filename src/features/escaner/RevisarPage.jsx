import { useNavigate } from "react-router-dom";
import TopBar from "../../components/TopBar";
import EmptyState from "../../components/EmptyState";
import TicketForm from "../resguardos/TicketForm";
import DocumentThumb from "../resguardos/DocumentThumb";
import { emptyTicketValues } from "../resguardos/ticketValues";
import { useTickets } from "../resguardos/TicketsContext";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

// Revisar y guardar: el documento recién escaneado más el formulario. Hasta que haya OCR,
// los datos se escriben a mano; el documento se guarda tal cual.
export default function RevisarPage() {
  const navigate = useNavigate();
  const { draft, addTicket } = useTickets();
  const t = texts.formulario;

  if (!draft) {
    return (
      <>
        <TopBar title={t.reviewTitle} back={routes.escanear} />
        <EmptyState title={t.noDraft} action={{ label: t.noDraftAction, to: routes.escanear }} />
      </>
    );
  }

  return (
    <>
      <TopBar title={t.reviewTitle} back={routes.escanear} />
      <div className="revisar-document">
        <DocumentThumb document={draft} size="large" />
        <p className="form-hint">{t.reviewHint}</p>
      </div>
      <TicketForm
        initial={emptyTicketValues()}
        submitLabel={t.save}
        onSubmit={values => {
          const id = crypto.randomUUID();
          addTicket({ id, ...values, document: draft });
          navigate(routes.ticket(id), { replace: true });
        }}
      />
    </>
  );
}
