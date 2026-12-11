import { Link } from "react-router-dom";
import StateTag from "../../components/StateTag";
import DocumentThumb from "./DocumentThumb";
import { formatDate, formatMoney } from "./format";
import { documentTypes } from "../../config/states";
import { routes } from "../../config/navigation";

// Fila de la lista de Resguardos: miniatura; tienda e importe; artículos; fecha y estado.
// El estado va en su propia línea para que la tienda tenga todo el ancho en móvil.
export default function TicketRow({ ticket, status }) {
  const type = documentTypes.find(item => item.id === ticket.type);
  const articles = ticket.articles.map(article => article.name).filter(Boolean).join(", ");
  return (
    <li>
      <Link to={routes.ticket(ticket.id)} className="ticket-row">
        <DocumentThumb document={ticket.document} />
        <span className="ticket-row-body">
          <span className="ticket-row-line">
            <span className="ticket-row-store">{ticket.store}</span>
            <span className="ticket-row-amount mono">{type?.amounts ? formatMoney(ticket.total) : type?.label}</span>
          </span>
          {articles && <span className="ticket-row-articles">{articles}</span>}
          <span className="ticket-row-line">
            <span className="ticket-row-meta mono">{formatDate(ticket.date)}</span>
            <StateTag label={status.label} tone={status.tone} />
          </span>
        </span>
      </Link>
    </li>
  );
}
