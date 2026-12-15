import { useNavigate, useParams } from "react-router-dom";
import TopBar from "../../components/TopBar";
import EmptyState from "../../components/EmptyState";
import TicketForm from "./TicketForm";
import { useTickets } from "./TicketsContext";
import { routes } from "../../config/navigation";
import { texts } from "../../config/texts";

// Edita los datos del ticket. El documento original no se toca.
export default function EditarTicketPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tickets, updateTicket } = useTickets();
  const ticket = tickets.find(item => item.id === id);
  const t = texts.formulario;

  if (!ticket) {
    return (
      <>
        <TopBar title={t.editTitle} back={routes.resguardos} />
        <EmptyState title={texts.ticket.notFound} />
      </>
    );
  }

  const { type, store, date, total, articles, deadlines } = ticket;

  return (
    <>
      <TopBar title={t.editTitle} back={routes.ticket(id)} />
      <TicketForm
        initial={{ type, store, date, total, articles, deadlines }}
        submitLabel={t.saveChanges}
        onSubmit={values =>
          updateTicket(id, values)
            .then(() => navigate(routes.ticket(id), { replace: true }))
            .catch(() => {})
        }
      />
    </>
  );
}
